import { ComponentStore } from '@ngrx/component-store';

import { switchMap, tap } from 'rxjs/operators';
import { Inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { tapResponse } from '@ngrx/operators';

import { Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response';
import { PaginatedResult } from '../models/page-response';
import { CategoryService } from '../services/api/category.service';
import { SearchCategoryRequest } from '../models/request/sale/category/search-category-request';
import { CategoryResponse } from '../models/response/sale/category-response';
import { CustomerCategoryDeleteReq, CustomerCategoryUpdateReq } from '../models/request/sale/category/customer/create-customer-category';
import { LoadingService } from '../services/loading.service';


export interface CategoryState {
    getCategoryLoading: boolean;
    totalCategory: number;
    currentCategory: any;
    currentCategoryId: any;
    categoryList: CategoryResponse[];
    categoryId: string;
    currentMaNhom: string;
}

// export type DeleteOrderEffectParams = {
//     orderIds: number[],
//     onSuccess?: () => void,
//     onError?: (err: any) => void
// };
@Injectable({ providedIn: 'root' })
export class CategoryStore extends ComponentStore<CategoryState> {
    constructor(
        private categoryService: CategoryService,
        private router: Router,
        @Inject(LoadingService) private loadingService: LoadingService,
    ) {
        super(<CategoryState>{
            getCategoryLoading: false,
            categoryList: [],
            totalCategory: 0,
            categoryId: "",
            currentCategory: null,
            currentCategoryId: "",
            currentMaNhom: ""
        });
    }

    readonly categoryList$ = this.select((state) => state.categoryList);
    readonly totalCategory$ = this.select((state) => state.totalCategory);
    readonly getCategoryLoading$ = this.select((state) => state.getCategoryLoading);
    readonly getCurrentCategory$ = this.select((state) => state.currentCategory);
    readonly getCurrentMaNhom$ = this.select((state) => state.currentMaNhom);

    readonly setCurrentCategory = this.updater((state, item: any) => {
        return { ...state, currentCategory: item };
    });


    readonly dataCategoryVm$ = this.select(
        this.categoryList$, this.totalCategory$, this.getCategoryLoading$,
        this.getCurrentCategory$,
        (categoryList, totalCategory, getCategoryLoading, currentCategory) => ({
            categoryList,
            totalCategory,
            getCategoryLoading,
            currentCategory
        })
    );

    readonly getCategoryList = this.effect((param$: Observable<SearchCategoryRequest>) => param$.pipe(
        tap(() => this.patchState({ getCategoryLoading: true })),
        switchMap((param) => this.categoryService.searchCategory(param).pipe(
            tapResponse((response: ApiResponse<PaginatedResult<CategoryResponse>>) => {
                
                this.patchState({
                    categoryList: response.Data.Data || [],
                    getCategoryLoading: false,
                    totalCategory: response.Data.TotalRecords,
                });

            }, error => {
                this.patchState({ getCategoryLoading: false });
            })
        ))
    ));

    readonly createCategory = this.effect((param$: Observable<any>) => param$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        switchMap((param) => this.categoryService.createCategory(param.req).pipe(
            tapResponse((response: ApiResponse<string>) => {

                const msg: any[] = [{ severity: 'success', detail: 'Thêm mới thành công' }];
                if (response.StatusCode == 200) {

                    param.onSuccess?.(msg);
                    this.patchState({ categoryId: response.Data });
                    this.loadingService.hide()


                }
            }, (error: any) => {
                const msg: any[] = [{ severity: 'error', detail: error?.error.Message }];
                param.onSuccess?.(msg);
                this.loadingService.hide()
                // console.log(error);
            })
        ))
    ));

    readonly getDetailCategory = this.effect((param$: Observable<string>) => param$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        switchMap((param) => this.categoryService.getCategory(param).pipe(
            tapResponse((response: ApiResponse<CategoryResponse>) => {
                if (response.StatusCode == 200) {
                    this.patchState({ currentCategory: response.Data });
                    this.loadingService.hide()
                }
            }, error => {
                // console.log(error);
                this.loadingService.hide()
            })
        ))
    ));

    readonly updateCategory = this.effect((param$: Observable<CustomerCategoryUpdateReq>) => param$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        switchMap((param) => this.categoryService.updateCategory(param.req).pipe(
            tapResponse((response: ApiResponse<any>) => {
                const msg: any[] = [{ severity: 'success', detail: 'Cập nhật thành công' }];
                if (response.StatusCode == 200) {
                    param.onSuccess?.(msg);
                    this.patchState({ currentCategoryId: response.Data?.ID, currentMaNhom: response.Data?.MA_NHOM });
                    this.loadingService.hide()

                }
            }, (error: any) => {

                const msg: any[] = [{ severity: 'error', detail: error?.error.Message }];
                param.onSuccess?.(msg);
                this.loadingService.hide()

            })
        ))
    ));

    readonly deleteCategory = this.effect((param$: Observable<CustomerCategoryDeleteReq>) => param$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        switchMap(({ categoryIds, onSuccess, onError }) => this.categoryService.delete(categoryIds).pipe(
            tapResponse((response) => {
                const msg: any[] = [{ severity: 'success', detail: 'Xóa thành công' }];

                if (response.StatusCode == 200) {
                    onSuccess?.(msg);
                    this.loadingService.hide()

                }
            }, (error:any) => {
                const msg: any[] = [{ severity: 'error', detail:  error?.error.Message??'Xóa không thành công' }];
                onError?.(msg);
                this.loadingService.hide()
            })
        ))
    ));
}
