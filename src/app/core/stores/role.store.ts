import { ComponentStore } from '@ngrx/component-store';

import { Inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';

import { filter, Observable, switchMap, tap, withLatestFrom } from 'rxjs';

import { tapResponse } from '@ngrx/operators';
import { ApiResponse } from '../models/api-response';
import { PaginatedResult } from '../models/page-response';
import { DeleteRoleEffectParams, RoleCreateReq, RoleResponse, RoleUpdateReq, SearchRoleRequest } from '../models/request/role/role-search-request';
import { RoleService } from '../services/api/role.service';
import { LoadingService } from '../services/loading.service';
declare var $: any;

export interface RoleState {
    isSuccess: any;
    data: any;
    roleList: any;
    totalRole: any;
    item: any;
    currentRoleId: any;//CHỈ PHỤC VỤ cho màn thêm ms trong create order
    isLoading: any;
    isGetAll: any;

}

@Injectable({ providedIn: 'root' })
export class RoleStore extends ComponentStore<RoleState> {
    constructor(
        private router: Router,
        private roleService: RoleService,
        @Inject(LoadingService) private loadingService: LoadingService,

    ) {

        super(<RoleState><unknown>{
            isSuccess: null
        });

    }

    readonly getCurrentRole$ = this.select((state) => state.item);
    readonly getCurrentRoleId$ = this.select((state) => state.currentRoleId);
    readonly getRoleList$ = this.select((state) => state.roleList);
    readonly getTotalRole$ = this.select((state) => state.totalRole);
    readonly getIsLoading$ = this.select((state) => state.isLoading);
    readonly getIsGetAll$ = this.select((state) => state.isGetAll);


    readonly roleVm$ = this.select(
        this.getCurrentRole$,
        this.getCurrentRoleId$,
        this.getRoleList$,
        this.getTotalRole$,
        this.getIsLoading$,
        this.getIsGetAll$,
        (currentRole, currentRoleId, roleList, totalRole, isLoading, isGetAll) => ({ currentRole, currentRoleId, roleList, totalRole, isLoading, isGetAll }));


    readonly getRoleListMobile = this.effect(
        (param$: Observable<SearchRoleRequest>) =>
            param$.pipe(
                tap(() => {
                    this.patchState({ isLoading: true })
                }),
                withLatestFrom(
                    this.select(state => ({
                        isGetAll: state.isGetAll,
                        roleList: state.roleList,
                    }))
                ),
                filter(([param, state]) => {

                    return !state.isGetAll;
                }),
                switchMap(([param, state]) =>
                    this.roleService.searchRole(param).pipe(
                        tapResponse(
                            async (response: ApiResponse<PaginatedResult<RoleResponse>>) => {
                                const totalPages = Math.ceil(
                                    response.Data.TotalRecords / response.Data.PageSize
                                );
                                const hasMore =
                                    totalPages === param.PageNumber ||
                                        param.PageNumber > totalPages
                                        ? false
                                        : true;



                                this.patchState({
                                    roleList: [
                                        ...(state.roleList || []),
                                        ...response.Data.Data,
                                    ],
                                    isLoading: false,
                                    isGetAll: !hasMore,
                                    totalRole: response.Data.TotalRecords,
                                });
                            },
                            error => {
                                this.patchState({ isLoading: false });
                            }
                        )
                    )
                )
            )
    );


    readonly getRoleList = this.effect((param$: Observable<SearchRoleRequest>) => param$.pipe(
        tap(() => this.patchState({ isLoading: true })),
        switchMap((param) => this.roleService.searchRole(param).pipe(
            tapResponse((response: ApiResponse<PaginatedResult<RoleResponse>>) => {

                this.patchState({
                    roleList: response.Data.Data || [],
                    isLoading: false,
                    totalRole: response.Data.TotalRecords,
                });

            }, error => {
                this.patchState({ isLoading: false });
            })
        ))
    ));

    readonly setCurrentRole = this.updater((state, { key, value }: { key: string, value: string | undefined }) => {
        return { ...state, [key]: value };
    });

    readonly createRole = this.effect((param$: Observable<RoleCreateReq>) => param$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        switchMap((param) => this.roleService.createRole(param.req).pipe(
            tapResponse((response: ApiResponse<string>) => {

                const msg: any[] = [{ severity: 'success', detail: 'Thêm mới thành công' }];
                if (response?.StatusCode == 200) {
                    param.onSuccess?.(msg);
                    this.patchState({ currentRoleId: response.Data });
                    this.loadingService.hide()
                }
            }, (error: any) => {
                const msg: any[] = [{ severity: 'error', detail: error?.error.Message }];
                param.onSuccess?.(msg);
                // console.log(error);
                this.loadingService.hide()

            })
        ))
    ));

    readonly deleteRole = this.effect((param$: Observable<DeleteRoleEffectParams>) => param$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        switchMap(({ roleIds, onSuccess, onError }) => this.roleService.delete(roleIds).pipe(
            tapResponse((response) => {
                const msg: any[] = [{ severity: 'success', detail: 'Xóa thành công' }];

                if (response.StatusCode == 200) {
                    onSuccess?.();
                    this.loadingService.hide()

                }
            }, (error:any) => {
                
                const msg: any[] = [{ severity: 'error', detail: 'Xóa không thành công', message: error?.error?.Message }];
                // console.log(error);
                onError?.(msg);
                this.loadingService.hide()

            })
        ))
    ));

    readonly updateRole = this.effect((param$: Observable<RoleUpdateReq>) => param$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        switchMap((param) => this.roleService.update(param.req).pipe(
            tapResponse((response: ApiResponse<RoleResponse>) => {

                const msg: any[] = [{ severity: 'success', detail: 'Cập nhật thành công' }];
                if (response.StatusCode == 200) {
                    param.onSuccess?.(msg);
                    this.loadingService.hide()

                    // this.patchState({ currentCustomerId: response.Data?.ID });
                }
            }, error => {
                const msg: any[] = [{ severity: 'error', detail: 'Thất bại' }];
                param.onSuccess?.(msg);
                this.loadingService.hide()

                // console.log(error);
            })
        ))
    ));

    readonly getDetailRole = this.effect((param$: Observable<string>) => param$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        switchMap((param) => this.roleService.getRole(param).pipe(
            tapResponse((response: ApiResponse<RoleResponse>) => {
                if (response.StatusCode == 200) {
                    this.patchState({ item: response.Data });
                    this.loadingService.hide()
                }
            }, error => {
                this.loadingService.hide()

                // console.log(error);
            })
        ))
    ));

    readonly setFieldStore = this.updater((state: any, { key, data }: { key: string, data: any }) => {
        return { ...state, [key]: data };
    });
}
