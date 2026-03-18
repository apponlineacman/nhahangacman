import { ComponentStore } from '@ngrx/component-store';

import { switchMap, tap } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { tapResponse } from '@ngrx/operators';

import { Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response';
import { PaginatedResult } from '../models/page-response';
import { DonViTinhService } from '../services/api/don-vi-tinh.service';
import { DonViTinhResponse, SearchDonViTinhRequest } from '../models/request/sale/donvitinh/create-don-vi-tinh-request';


export interface DonViTinhState {
    getDonViTinhLoading: boolean;
    totalDonViTinh: number;
    currentDonViTinh: any;
    currentDonViTinhId: any;
    donViTinhList: DonViTinhResponse[];
    donViTinhId: string;
}


@Injectable({ providedIn: 'root' })
export class DonViTinhStore extends ComponentStore<DonViTinhState> {
    constructor(
        private donViTinhService: DonViTinhService,
        private router: Router
    ) {
        super(<DonViTinhState>{
            getDonViTinhLoading: false,
            donViTinhList: [],
            totalDonViTinh: 0,
            donViTinhId: "",
            currentDonViTinh: null,
            currentDonViTinhId: "",
        });
    }

    readonly donViTinhList$ = this.select((state) => state.donViTinhList);
    readonly totalDonViTinh$ = this.select((state) => state.totalDonViTinh);
    readonly getDonViTinhLoading$ = this.select((state) => state.getDonViTinhLoading);
    readonly getCurrentDonViTinh$ = this.select((state) => state.currentDonViTinh);

    readonly setCurrentDonViTinh = this.updater((state, item: any) => {
        return { ...state, currentDonViTinh: item };
    });

    readonly dataDVTVm$ = this.select(
        this.donViTinhList$, this.totalDonViTinh$, this.getDonViTinhLoading$,
        this.getCurrentDonViTinh$,
        (donViTinhList, totalDonViTinh, getDonViTinhLoading, currentDonViTinh) => ({
            donViTinhList,
            totalDonViTinh,
            getDonViTinhLoading,
            currentDonViTinh
        })
    );

    readonly getDonViTinhList = this.effect((param$: Observable<SearchDonViTinhRequest>) => param$.pipe(
        tap(() => this.patchState({ getDonViTinhLoading: true })),
        switchMap((param) => this.donViTinhService.search(param).pipe(
            tapResponse((response: ApiResponse<PaginatedResult<DonViTinhResponse>>) => {
                
                this.patchState({
                    donViTinhList: response.Data.Data || [],
                    getDonViTinhLoading: false,
                    totalDonViTinh: response.Data.TotalRecords,
                });

            }, error => {
                this.patchState({ getDonViTinhLoading: false });
            })
        ))
    ));

    // readonly createCategory = this.effect((param$: Observable<any>) => param$.pipe(
    //     switchMap((param) => this.categoryService.createCategory(param.req).pipe(
    //         tapResponse((response: ApiResponse<string>) => {

    //             const msg: any[] = [{ severity: 'success', detail: 'Thêm mới thành công' }];
    //             if (response.StatusCode == 200) {
    //                 console.log(response);
                    
    //                 param.onSuccess?.(msg);
    //                 this.patchState({ categoryId: response.Data });

    //             }
    //         }, (error: any) => {
    //             const msg: any[] = [{ severity: 'error', detail: error?.error.ExceptionMessage }];

    //             param.onSuccess?.(msg);
    //             console.log(error);
    //         })
    //     ))
    // ));

    // readonly getDetailCategory = this.effect((param$: Observable<string>) => param$.pipe(
    //     switchMap((param) => this.categoryService.getCategory(param).pipe(
    //         tapResponse((response: ApiResponse<CategoryResponse>) => {
    //             if (response.StatusCode == 200) {
    //                 this.patchState({ currentCategory: response.Data });
    //             }
    //         }, error => {
    //             console.log(error);
    //         })
    //     ))
    // ));

    // readonly updateCategory = this.effect((param$: Observable<CustomerCategoryUpdateReq>) => param$.pipe(
    //     switchMap((param) => this.categoryService.updateCategory(param.req).pipe(
    //         tapResponse((response: ApiResponse<any>) => {
    //             const msg: any[] = [{ severity: 'success', detail: 'Cập nhật thành công' }];
    //             if (response.StatusCode == 200) {                    
    //                 param.onSuccess?.(msg);
    //                 this.patchState({ currentCategoryId: response.Data?.ID , currentMaNhom: response.Data?.MA_NHOM});
    //             }
    //         }, (error: any) => {

    //             const msg: any[] = [{ severity: 'error', detail: error?.error.ExceptionMessage }];
    //             param.onSuccess?.(msg);
    //             console.log(error);
    //         })
    //     ))
    // ));

    // readonly deleteCategory = this.effect((param$: Observable<CustomerCategoryDeleteReq>) => param$.pipe(
    //     switchMap(({ categoryIds, onSuccess, onError }) => this.categoryService.delete(categoryIds).pipe(
    //         tapResponse((response) => {
    //             const msg: any[] = [{ severity: 'success', detail: 'Xóa thành công' }];

    //             if (response.StatusCode == 200) {
    //                 onSuccess?.(msg);
    //             }
    //         }, error => {
    //             const msg: any[] = [{ severity: 'error', detail: 'Xóa không thành công' }];
    //             console.log(error);
    //             onError?.(msg);
    //         })
    //     ))
    // ));
}
