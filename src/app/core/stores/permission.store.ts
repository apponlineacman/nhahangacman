import { ComponentStore } from '@ngrx/component-store';

import { switchMap, tap } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { tapResponse } from '@ngrx/operators';

import { Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response';
import { PaginatedResult } from '../models/page-response';
import { PermissionService } from '../services/api/permission.service';
import { DeletePermission, PermissionResponse, PermissionUpdateReq, SearchPermissionRequest } from '../models/request/permissions/search-permission-request';


export interface PermissionState {
    getPermissionLoading: boolean;
    totalPermission: number;
    currentPermission: any;
    currentPermissionId: any;
    permissionList: any[] | null;
    permissionId: string;
}

@Injectable({ providedIn: 'root' })
export class PermissionStore extends ComponentStore<PermissionState> {
    constructor(
        private permissionService: PermissionService,
        private router: Router
    ) {
        super(<PermissionState>{
            getPermissionLoading: false,
            totalPermission: 0,
            currentPermission: 0,
            currentPermissionId: "",
            permissionList: null,
            permissionId: "",
        });
    }

    readonly permissionList$ = this.select((state) => state.permissionList);
    readonly totalPermission$ = this.select((state) => state.totalPermission);
    readonly getPermissionLoading$ = this.select((state) => state.getPermissionLoading);
    readonly getCurrentPermission$ = this.select((state) => state.currentPermission);

    readonly setCurrentPermission = this.updater((state, item: any) => {
        return { ...state, currentPermission: item };
    });

    readonly setPermissionList = this.updater((state, data: any) => {
        return { ...state, permissionList: data };
    });

    readonly dataPermissionVm$ = this.select(
        this.permissionList$, this.totalPermission$, this.getPermissionLoading$,
        this.getCurrentPermission$,
        (permissionList, totalPermission, getPermissionLoading, currentPermission) => ({
            permissionList,
            totalPermission,
            getPermissionLoading,
            currentPermission
        })
    );

    readonly getPermissionList = this.effect((param$: Observable<SearchPermissionRequest>) => param$.pipe(
        tap(() => this.patchState({ getPermissionLoading: true })),
        switchMap((param) => this.permissionService.searchPermissions(param).pipe(
            tapResponse((response: ApiResponse<PaginatedResult<PermissionResponse>>) => {
                
                this.patchState({
                    permissionList: response.Data.Data || [],
                    getPermissionLoading: false,
                    totalPermission: response.Data.TotalRecords,
                });

            }, error => {
                this.patchState({ getPermissionLoading: false });
            })
        ))
    ));

    readonly getPermissionInRoleViewList = this.effect((param$: Observable<SearchPermissionRequest>) => param$.pipe(
        tap(() => this.patchState({ getPermissionLoading: true })),
        switchMap((param) => this.permissionService.searchPermissionsJson(param).pipe(
            tapResponse((response: ApiResponse<PaginatedResult<PermissionResponse>>) => {
                
                // const data = handleData(response.Data.Data || []);
                this.patchState({
                    permissionList: response.Data.Data || [],
                    getPermissionLoading: false,
                    totalPermission: response.Data.TotalRecords,
                });

            }, error => {
                this.patchState({ getPermissionLoading: false });
            })
        ))
    ));

    readonly createPermission = this.effect((param$: Observable<any>) => param$.pipe(
        switchMap((param) => this.permissionService.createPermission(param.req).pipe(
            tapResponse((response: ApiResponse<string>) => {

                const msg: any[] = [{ severity: 'success', detail: 'Thêm mới thành công' }];
                if (response.StatusCode == 200) {
                    param.onSuccess?.(msg);
                    this.patchState({ permissionId: response.Data });

                }
            }, (error: any) => {
                const msg: any[] = [{ severity: 'error', detail: error?.error.Message }];

                param.onSuccess?.(msg);
                // console.log(error);
            })
        ))
    ));

    readonly getDetailPermission = this.effect((param$: Observable<string>) => param$.pipe(
        switchMap((param) => this.permissionService.getPermission(param).pipe(
            tapResponse((response: ApiResponse<PermissionResponse>) => {
                if (response.StatusCode == 200) {
                    this.patchState({ currentPermission: response.Data });
                }
            }, error => {
                // console.log(error);
            })
        ))
    ));

    readonly updatePermission = this.effect((param$: Observable<PermissionUpdateReq>) => param$.pipe(
        switchMap((param) => this.permissionService.update(param.req).pipe(
            tapResponse((response: ApiResponse<any>) => {
                const msg: any[] = [{ severity: 'success', detail: 'Cập nhật thành công' }];
                if (response.StatusCode == 200) {
                    param.onSuccess?.(msg);
                    this.patchState({ currentPermissionId: response.Data?.ID });
                }
            }, (error: any) => {

                const msg: any[] = [{ severity: 'error', detail: error?.error.Message }];
                param.onSuccess?.(msg);
                // console.log(error);
            })
        ))
    ));

    readonly deletePermission = this.effect((param$: Observable<DeletePermission>) => param$.pipe(
        switchMap(({ permissionIds, onSuccess, onError }) => this.permissionService.delete(permissionIds).pipe(
            tapResponse((response) => {
                const msg: any[] = [{ severity: 'success', detail: 'Xóa thành công' }];

                if (response.StatusCode == 200) {
                    onSuccess?.();
                }
            }, error => {
                const msg: any[] = [{ severity: 'error', detail: 'Xóa không thành công' }];
                // console.log(error);
                onError?.(msg);
            })
        ))
    ));

   

   
}
