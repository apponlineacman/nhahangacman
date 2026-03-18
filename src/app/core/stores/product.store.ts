import { ComponentStore } from '@ngrx/component-store';

import { Inject, Injectable, Injector } from '@angular/core';
import { Router } from '@angular/router';

import { filter, firstValueFrom, Observable, switchMap, tap, withLatestFrom } from 'rxjs';

import { tapResponse } from '@ngrx/operators';
import { ApiResponse } from '../models/api-response';
import { PaginatedResult } from '../models/page-response';
import { ProductService } from '../services/api/product.service';
import { GetSLRequest, SearchProductRequest } from '../models/request/sale/search-product-request';
import { ProductResponse } from '../models/response/sale/product-response';
import { DeleteProductEffectParams, ProductCreateReq, ProductUpdateReq } from '../models/request/sale/product/create-product-request';
import { uploadPathServer } from '../constant/constant';
import { AuthService } from '../services/api/auth.service';
import { LoadingService } from '../services/loading.service';
import { UnitStore } from './unit.store';
import { ToastrService } from 'ngx-toastr';
declare var $: any;

export interface ProductState {
    isSuccess: any;
    data: any;
    productList: any;
    totalProduct: any;
    item: any;
    currentProductId: any;//CHỈ PHỤC VỤ cho màn thêm ms trong create order
    isLoading: any;
    tonKhoItem: any;
    isSaveTemp: any;
    currentQuantity: any;
    currentProductSelect: any;
    isGetAll: any;

    groupSelected: any;
}

@Injectable({ providedIn: 'root' })
export class ProductStore extends ComponentStore<ProductState> {

    constructor(
        private router: Router,
        private productService: ProductService,
        private authService: AuthService,
        private unitStore: UnitStore,
        private toastr: ToastrService,
        @Inject(Injector) private injector: Injector,
        @Inject(LoadingService) private loadingService: LoadingService,

    ) {

        super(<ProductState><unknown>{
            isSuccess: null,
            isSaveTemp: false
        });

    }

    readonly getCurrentProduct$ = this.select((state) => state.item);
    readonly getCurrentProductId$ = this.select((state) => state.currentProductId);
    readonly getProductList$ = this.select((state) => state.productList);
    readonly getTotalProduct$ = this.select((state) => state.totalProduct);
    readonly getTonKhoItem$ = this.select((state) => state.tonKhoItem);
    readonly getIsSaveTemp$ = this.select((state) => state.isSaveTemp);
    readonly getCurrentQuantity$ = this.select((state) => state.currentQuantity);
    readonly getCurrentProductSelect$ = this.select((state) => state.currentProductSelect);
    readonly getIsLoading$ = this.select((state) => state.isLoading);
    readonly isGetAll$ = this.select((state) => state.isGetAll);
    readonly getGroupSelected$ = this.select((state) => state.groupSelected);


    readonly productVm$ = this.select(
        this.getCurrentProduct$,
        this.getCurrentProductId$,
        this.getProductList$,
        this.getTotalProduct$,
        this.getTonKhoItem$,
        this.getIsSaveTemp$,
        this.getIsLoading$,
        this.isGetAll$,
        (currentProduct, currentProductId, productList, totalProduct, tonKhoItem, isSaveTemp, isLoading, isGetAll) => ({ currentProduct, currentProductId, productList, totalProduct, tonKhoItem, isSaveTemp, isLoading, isGetAll }));

    async handleData(items: any[]) {
        const tenData = this.authService.getTenDataFromToken();
        const dvisd = await firstValueFrom(this.unitStore.info$);

        const results = await Promise.all(
            items.map(async (item: any) => {
                const nhom = item?.NHOM || '';
                const maVt = item?.MA_VT || '';
                // ${new Date().getFullYear().toString()}
                const path = `${uploadPathServer}${tenData}/ANH_DOANHTHU/${maVt.includes('N') ? maVt : nhom + maVt}.png?ts=${new Date().getTime()}`;

                const exists = await this.imageExists(path);

                return {
                    ...item,
                    IMAGE: exists ? path : ''
                };
            })
        );

        return results;
    }

    imageExists(url: string): Promise<boolean> {
        return new Promise(resolve => {
            const img = new Image();
            img.onload = () => resolve(true);
            img.onerror = () => resolve(false);
            img.src = url;
        });
    }

    readonly getProductListMobile = this.effect(
        (param$: Observable<SearchProductRequest>) =>
            param$.pipe(
                tap(() => {
                    this.patchState({ isLoading: true })
                }),
                withLatestFrom(
                    this.select(state => ({
                        isGetAll: state.isGetAll,
                        productList: state.productList,
                    }))
                ),
                filter(([param, state]) => {
                    // Chỉ chạy tiếp nếu chưa lấy hết dữ liệu

                    return !state.isGetAll;
                }),
                switchMap(([param, state]) =>
                    this.productService.searchProduct(param).pipe(
                        tapResponse(
                            async (response: ApiResponse<PaginatedResult<ProductResponse>>) => {
                                const totalPages = Math.ceil(
                                    response.Data.TotalRecords / response.Data.PageSize
                                );
                                const hasMore =
                                    totalPages === param.PageNumber ||
                                        param.PageNumber > totalPages
                                        ? false
                                        : true;


                                var handleData = await this.handleData(response?.Data?.Data)

                                this.patchState({
                                    productList: [
                                        ...(state.productList || []),
                                        ...handleData,
                                    ],
                                    isLoading: false,
                                    isGetAll: !hasMore,
                                    totalProduct: response.Data.TotalRecords,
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


    readonly getProductList = this.effect((param$: Observable<SearchProductRequest>) => param$.pipe(
        tap(() => this.patchState({ isLoading: true })),
        switchMap((param) => this.productService.searchProduct(param).pipe(
            tapResponse(async (response: ApiResponse<PaginatedResult<ProductResponse>>) => {

                var handleData = await this.handleData(response?.Data?.Data)

                this.patchState({
                    productList: handleData || [],
                    isLoading: false,
                    totalProduct: response.Data.TotalRecords,
                });

            }, (error:any) => {
                this.patchState({ isLoading: false });
                this.toastr.error(error?.error?.Message || 'Lỗi hệ thống')
            })
        ))
    ));

    readonly setCurrentProduct = this.updater((state, { key, value }: { key: string, value: string | undefined }) => {
        return { ...state, [key]: value };
    });


    readonly createProduct = this.effect((param$: Observable<ProductCreateReq>) => param$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        switchMap((param) => this.productService.createProduct(param.req).pipe(
            tapResponse((response: ApiResponse<string>) => {

                const msg: any[] = [{ severity: 'success', detail: 'Thêm mới thành công' }];
                if (response?.StatusCode == 200) {
                    param.onSuccess?.(msg);
                    this.patchState({ currentProductId: response.Data });
                    this.loadingService.hide()

                }
            }, error => {
                const msg: any[] = [{ severity: 'error', detail: 'Thất bại' }];
                param.onSuccess?.(msg);
                this.loadingService.hide()
                // console.log(error);
            })
        ))
    ));

    readonly createProductImage = this.effect((param$: Observable<any>) => param$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        switchMap((param) => this.productService.createProductImage(param.req).pipe(
            tapResponse((response: ApiResponse<string>) => {

                const msg: any[] = [{ severity: 'success', detail: 'Thêm mới thành công' }];
                if (response?.StatusCode == 200) {
                    param.onSuccess?.(msg);
                    this.patchState({ currentProductId: response.Data });
                    this.loadingService.hide()
                }
            }, (error: any) => {
                const msg: any[] = [{ severity: 'error', detail: error?.error?.Message }];
                param.onSuccess?.(msg);
                this.loadingService.hide()
            })
        ))
    ));

    readonly deleteProduct = this.effect((param$: Observable<DeleteProductEffectParams>) => param$.pipe(
        switchMap(({ year, productIds, onSuccess, onError }) => this.productService.delete(productIds, year).pipe(
            tap(() => {
                this.loadingService.show()
            }),
            tapResponse((response) => {
                const msg: any[] = [{ severity: 'success', detail: 'Xóa thành công' }];

                if (response.StatusCode == 200) {
                    onSuccess?.();
                    this.loadingService.hide()
                }
            }, (error: any) => {
                const msg: any[] = [{ severity: 'error', detail: (error?.error.Message + (error?.error.Data != null ? error?.error?.Data[0]?.Messages[0] : '')) }];
                onError?.(msg);
                this.loadingService.hide()
            })
        ))
    ));

    readonly updateProduct = this.effect((param$: Observable<ProductUpdateReq>) => param$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        switchMap((param) => this.productService.update(param.req).pipe(
            tapResponse((response: ApiResponse<ProductResponse>) => {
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

    readonly updateProductImage = this.effect((param$: Observable<any>) => param$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        switchMap((param) => this.productService.updateImage(param.req, param.id).pipe(
            tapResponse((response: ApiResponse<ProductResponse>) => {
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

    readonly getDetailProduct = this.effect((param$: Observable<string>) => param$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        switchMap((param) => this.productService.getProduct(param).pipe(
            tapResponse((response: ApiResponse<ProductResponse>) => {
                if (response.StatusCode == 200) {
                    this.patchState({ item: response.Data });
                    this.loadingService.hide()
                }
            }, error => {
                // console.log(error);
                this.loadingService.hide()
            })
        ))
    ));

    readonly getSLTonKhoProduct = this.effect((param$: Observable<GetSLRequest>) => param$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        switchMap((param) => this.productService.getTonKho(param.maVt).pipe(
            tapResponse((response: ApiResponse<any>) => {
                if (response.StatusCode == 200) {
                    if (param.isqd == true) {
                        this.patchState({ tonKhoItem: null });

                        var tonKho = (param.product?.PHEP_TINH != null || param.product?.PHEP_TINH != undefined) ? ((param.product?.PHEP_TINH == "*") ? response.Data * param.product?.TILE_QUYDOI : (response.Data / param.product?.TILE_QUYDOI)) : (response?.Data)

                        var currentTon = param.currentQuantity + tonKho;

                        var slTon = param.sl - currentTon > 0 ? true : false;
                        if (slTon == true || tonKho <= 0) {
                            this.toastr.error(`Tồn kho: ${this.formatThreeDecimal(currentTon)} không đủ xuất cho số lượng: ${param.sl}`);
                            // this.patchState({ tonKhoItem: null });
                            this.patchState({ tonKhoItem: currentTon, });
                            param.error(currentTon);
                            this.loadingService.hide()
                            return;
                        }

                        // this.patchState({ tonKhoItem: null });
                        this.patchState({ tonKhoItem: currentTon, isSaveTemp: true, currentProductSelect: param.product, currentQuantity: param.sl });
                        //thực hiện lưu tạm hóa đơn luôn ở đây
                        param.success(currentTon);
                        this.loadingService.hide()
                    }
                    else {
                        this.patchState({ tonKhoItem: null, isSaveTemp: false });
                        var currentTon = param.currentQuantity + response.Data;

                        var slTon = param.sl - currentTon > 0 ? true : false;

                        if (slTon || response.Data <= 0) {
                            this.toastr.error(`Tồn kho: ${this.formatThreeDecimal(currentTon)} không đủ xuất cho số lượng: ${param.sl}`);
                            // this.patchState({ tonKhoItem: null });
                            this.patchState({ tonKhoItem: currentTon, });
                            param.error(currentTon);
                            this.loadingService.hide()
                            return;
                        }


                        this.patchState({ tonKhoItem: currentTon, isSaveTemp: true, currentProductSelect: param.product, currentQuantity: param.sl });

                        //thực hiện lưu tạm hóa đơn luôn ở đây
                        param.success(currentTon);
                        this.loadingService.hide()
                    }



                }
            }, error => {
                // console.log(error);
                this.loadingService.hide()
            })
        ))
    ));
    
    formatThreeDecimal(value: number | string): string {
        if (value == null || isNaN(Number(value))) return '';

        const num = Number(value);

        if (num % 1 === 0) {
            return num.toString();
        }

        return num.toFixed(3).replace('.', ',');
    }

    readonly getSLTonKhoSaveProduct = this.effect((param$: Observable<GetSLRequest>) => param$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        switchMap((param) => this.productService.getTonKho(param.maVt).pipe(
            tapResponse((response: ApiResponse<any>) => {
                if (response.StatusCode == 200) {
                    if (param.isqd == true) {
                        var tonKho = (param.product?.PHEP_TINH != null || param.product?.PHEP_TINH != undefined) ? ((param.product?.PHEP_TINH == "*") ? response.Data * param.product?.TILE_QUYDOI : (response.Data / param.product?.TILE_QUYDOI)) : (response?.Data)
                        
                        var currentTon = param.currentQuantity + tonKho;
                        param.success(currentTon);

                        this.loadingService.hide()
                    }
                    else {
                        this.patchState({ tonKhoItem: null, isSaveTemp: false });
                        var currentTon = param.currentQuantity + response.Data;

                        this.patchState({ tonKhoItem: currentTon });

                        param.success(currentTon);
                        this.loadingService.hide()
                    }
                }
            }, error => {
                // console.log(error);
                this.loadingService.hide()
            })
        ))
    ));


    readonly getProductListTonKho = this.effect((param$: Observable<SearchProductRequest>) => param$.pipe(
        tap(() => this.patchState({ isLoading: true })),
        switchMap((param) => this.productService.getListProductsTonKho(param).pipe(
            tapResponse(async (response: ApiResponse<PaginatedResult<ProductResponse>>) => {

                var handleData = await this.handleData(response?.Data?.Data)

                this.patchState({
                    productList: handleData || [],
                    isLoading: false,
                    totalProduct: response.Data.TotalRecords,
                });

            }, error => {
                this.patchState({ isLoading: false });
            })
        ))
    ));

    readonly setFieldStore = this.updater((state: any, { key, data }: { key: string, data: any }) => {
        return { ...state, [key]: data };
    });
    // get createOrderStore(): CreateOrderStore {
    //     return this.injector.get(CreateOrderStore);
    // }

}
