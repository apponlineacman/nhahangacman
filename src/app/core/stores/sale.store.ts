import { ComponentStore } from '@ngrx/component-store';

import { filter, finalize, switchMap, take, takeUntil, tap, withLatestFrom } from 'rxjs/operators';
import { Inject, Injectable, Injector } from '@angular/core';
import { Router } from '@angular/router';
import { tapResponse } from '@ngrx/operators';

import { interval, lastValueFrom, Observable, Subscription } from 'rxjs';
import { OrderService } from '../services/api/order.service';
import { SearchOrderExcelRequest, SearchOrderRequest, SearchOrderTempRequest } from '../models/request/sale/search-order-request';
import { ApiResponse } from '../models/api-response';
import { PaginatedResult } from '../models/page-response';
import { CreateOrderRequest, OrderDelete, PrintPdfReq, SignOrderRequest } from '../models/request/sale/create-order-request';
import { OrderResponse } from '../models/response/sale/order-response';
import { OrderDetailResponse } from '../models/response/sale/order-detail-response';
import { CusStorageManager } from '../services/storage.service';
import { getKeyStorage, maxTimeToRemoveSigning, openPdf, timeToInterval } from '@shared/utils/utils';
import { LoadingService } from '../services/loading.service';
import { ToastrService } from 'ngx-toastr';
import { CreateOrderStore } from './create-order.store';


export interface EcommerceState {
    getOrderLoading: boolean;
    totalOrder: number;
    totalOrderMobile: number;
    orderList: OrderResponse[];
    orderListMobile: OrderResponse[];
    orderListTemp: OrderResponse[];
    isEndGetAllOrderRecords: any;

    years: number[];
    //form invoice
    getFormOrderLoading: boolean;
    isSuccessDeleted: boolean;

    orderInfo: any;

    pdfFile: any;

    sumFilteredData: any;
    maxSoHd: any;
    base64Url: any;

    isShowPopup: any;
    fn: any;
    orderExcelLoading: any;

}

export type DeleteOrderEffectParams = {
    orderIds: number[],
    onSuccess?: () => void,
    onError?: (err: any) => void
};

export type ChangeStatusOrder = {
    req: OrderDelete,
    onSuccess?: (errorMessage: any) => void,
    onError?: (err: any) => void
};
@Injectable({ providedIn: 'root' })
export class OrderStore extends ComponentStore<EcommerceState> {
    private pollingSub?: Subscription;

    constructor(
        private orderService: OrderService,
        private router: Router,
        private injector: Injector,
        @Inject(LoadingService) private loadingService: LoadingService,
        private toastr: ToastrService,


    ) {
        super(<EcommerceState>{
            getOrderLoading: false,
            orderList: [],
            orderListTemp: [],

            totalOrder: 0,
            years: [],
            isSuccessDeleted: false,

            // form invoice
            getFormOrderLoading: false,
            orderInfo: null,
            pdfFile: "",
            isEndGetAllOrderRecords: false,
            sumFilteredData: 0,
            maxSoHd: 0,
            base64Url: "",
            isShowPopup: false,
            fn: "",
            orderListMobile: [],
            totalOrderMobile: 0,
            orderExcelLoading: false
        });
    }

    readonly orderList$ = this.select((state) => state.orderList);
    readonly orderListMobile$ = this.select((state) => state.orderListMobile);
    readonly totalOrderListMobile$ = this.select((state) => state.totalOrderMobile);
    readonly orderListTemp$ = this.select((state) => state.orderListTemp);
    readonly totalOrders$ = this.select((state) => state.totalOrder);
    readonly getOrderLoading$ = this.select((state) => state.getOrderLoading);
    readonly getOrderExcelLoading$ = this.select((state) => state.orderExcelLoading);
    readonly getOrder$ = this.select((state) => state.orderInfo);
    readonly getYears$ = this.select((state) => state.years);
    readonly getIsSuccess$ = this.select((state) => state.isSuccessDeleted);
    readonly getSumFilteredData$ = this.select((state) => state.sumFilteredData);
    readonly getMaxSHdon$ = this.select((state) => state.maxSoHd);
    readonly getBase64Url$ = this.select((state) => state.base64Url);
    readonly getIsShowPopup$ = this.select((state) => state.isShowPopup);
    readonly getFn$ = this.select((state) => state.fn);



    readonly dataOrderVm$ = this.select(
        this.orderList$, this.orderListTemp$, this.totalOrders$, this.getOrderLoading$, this.getOrder$,
        this.getYears$, this.getSumFilteredData$, this.getBase64Url$, this.orderListMobile$, this.totalOrderListMobile$, (orderList, orderListTemp, totalOrder, getOrderLoading, getOrder, getYears, getSumFilteredData, getBase64Url, orderListMobile, totalOrderMobile) => ({
            orderList,
            orderListTemp,
            totalOrder,
            getOrderLoading,
            getOrder,
            getYears,
            getSumFilteredData,
            getBase64Url,
            orderListMobile,
            totalOrderMobile
        })
    );

    readonly getOrderList = this.effect((param$: Observable<SearchOrderRequest>) => param$.pipe(
        tap(() => this.patchState({ getOrderLoading: true })),
        switchMap((param) => this.orderService.getOrderByUser(param).pipe(
            tapResponse((response: ApiResponse<PaginatedResult<OrderResponse>>) => {

                this.patchState({
                    orderList: param?.isTemp == false ? response.Data.Data : this.state().orderList,
                    orderListTemp: param?.isTemp == true ? response.Data.Data : this.state().orderListTemp,
                    getOrderLoading: false,
                    totalOrder: response.Data.TotalRecords,
                });

            }, error => {
                this.patchState({ getOrderLoading: false });
            })
        ))
    ));

    handlePollingTimeout() {
        this.pollingSub?.unsubscribe();
    }

    readonly signAllInvoice = this.effect((param$: Observable<SignOrderRequest>) => param$.pipe(
        tap(() => this.patchState({ getOrderLoading: true })),
        switchMap((param) => this.orderService.signAllInvoice(param.req).pipe(
            tapResponse((response: ApiResponse<any>) => {
                if (response.StatusCode == 200) {
                    //take max là 50 không cần đủ á

                    this.pollingSub = interval(timeToInterval).pipe(
                        take(maxTimeToRemoveSigning),
                        finalize(() => {
                            this.handlePollingTimeout();
                        })
                    )
                        .subscribe(() => this.pollUsbToken(param));
                    const msg: any[] = [{ severity: 'error', detail: "" }];
                    param.onSuccess(msg);
                }

                // this.patchState({
                //     orderList: param?.isTemp == false ? response.Data.Data : this.state().orderList,
                //     orderListTemp: param?.isTemp == true ? response.Data.Data : this.state().orderListTemp,
                //     getOrderLoading: false,
                //     totalOrder: response.Data.TotalRecords,
                // });
            }, (error: any) => {
                this.toastr.error(error?.error?.Message ?? 'Ký số thất bại');
                // const msg: any[] = [{ severity: 'error', detail: error?.error.Message }];
                param.onError("")
                this.patchState({ getOrderLoading: false });
            })
        ))
    ));
    readonly checkPreSigning = this.effect((param$: Observable<SignOrderRequest>) => param$.pipe(
        tap(() => this.patchState({ getOrderLoading: true })),
        switchMap((param) => this.orderService.checkPresigning(param.req).pipe(
            tapResponse((response: ApiResponse<any>) => {
                if (response.StatusCode == 200) {
                    //take max là 50 không cần đủ á
                    const msg: any[] = [{ severity: 'success', detail: "oke",  }];
                    param.onSuccess(msg);
                } else {
                    // const msg: any[] = [{ severity: 'error', detail: "Lỗi validate dữ liệu" }];
                    // param.onError(msg);
                    this.toastr.error( 'Dữ liệu gửi lên không hợp lệ');

                }

                // this.patchState({
                //     orderList: param?.isTemp == false ? response.Data.Data : this.state().orderList,
                //     orderListTemp: param?.isTemp == true ? response.Data.Data : this.state().orderListTemp,
                //     getOrderLoading: false,
                //     totalOrder: response.Data.TotalRecords,
                // });
            }, (error: any) => {
                
                this.toastr.error(error?.error?.Message ?? 'Dữ liệu gửi lên không hợp lệ');
                // const msg: any[] = [{ severity: 'error', detail: error?.error.Message }];
                param.onError("")
                this.patchState({ getOrderLoading: false });
            })
        ))
    ));


    readonly pollUsbToken = this.effect((param: Observable<any>) => param.pipe(
        tap(() => {
            this.loadingService.show();
        }),
        switchMap(param => {
            return this.orderService.pollUsbToken().pipe(
                tapResponse(
                    async (response: ApiResponse<any>) => {

                        if (response.StatusCode == 200) {
                            //đang ký thì = 2 thì tiếp tục

                            if (response.Data == "2") {
                                this.toastr.info('Đang ký số, vui lòng chờ...');
                                //tiếp tục
                            } else if (response.Data == "1") {
                                //thành công thì dừng interval thông báo thành công và đóng tab
                                //dừng interval
                                param.onSuccess("");
                                this.pollingSub?.unsubscribe();
                                this.toastr.success('Ký số thành công');
                                this.loadingService.hide()
                            }
                        }
                    },
                    (error: any) => {
                        //lỗi thì dùng interval và báo lỗi
                        if (error?.error?.Data != null) {
                            if (error?.error?.Data?.JSON != null) {
                                CusStorageManager.saveToLocalStorage(`JSON_MTT`, error.error.Data?.JSON);
                            }
                            CusStorageManager.saveToLocalStorage(`XMLNB_INTRUST`, error.error.Data?.XMLNB);
                            CusStorageManager.saveToLocalStorage(`XMLNNT_INTRUST`, error.error.Data?.XMLNNT);
                        }

                        // this.getStatusOrder(param);
                        this.toastr.error(error?.error?.Message ?? 'Ký số thất bại');
                        this.pollingSub?.unsubscribe();
                        this.loadingService.hide()
                        return;
                    }
                )
            );
        })
    ));

    readonly getOrderExcelList = this.effect((param$: Observable<SearchOrderExcelRequest>) => param$.pipe(
        tap(() => this.patchState({ orderExcelLoading: true })),
        switchMap((param) => this.orderService.getOrderByUser(param.req).pipe(
            tapResponse((response: ApiResponse<PaginatedResult<OrderResponse>>) => {

                param.callBack(response?.Data.Data, response.Data.TotalRecords);

                this.patchState({
                    orderExcelLoading: false,
                });

            }, error => {
                this.patchState({ orderExcelLoading: false });
            })
        ))
    ));

    readonly getOrderListMobile = this.effect(
        (param$: Observable<SearchOrderRequest>) =>
            param$.pipe(
                tap(() => {
                    this.patchState({ getOrderLoading: true, })
                }),
                withLatestFrom(
                    this.select(state => ({
                        isEndGetAllOrderRecords: state.isEndGetAllOrderRecords,
                        orderListMobile: state.orderListMobile,
                    }))
                ),
                filter(([param, state]) => {
                    // Chỉ chạy tiếp nếu chưa lấy hết dữ liệu
                    return !state.isEndGetAllOrderRecords;
                }),
                switchMap(([param, state]) =>
                    this.orderService.getOrderByUser(param).pipe(
                        tapResponse(
                            (response: ApiResponse<PaginatedResult<OrderResponse>>) => {
                                const totalPages = Math.ceil(
                                    response.Data.TotalRecords / response.Data.PageSize
                                );
                                const hasMore =
                                    totalPages === param.PageNumber ||
                                        param.PageNumber > totalPages
                                        ? false
                                        : true;


                                this.patchState({
                                    orderListMobile: [
                                        ...(state.orderListMobile || []),
                                        ...response.Data.Data,
                                    ],
                                    getOrderLoading: false,
                                    isEndGetAllOrderRecords: !hasMore,
                                    totalOrderMobile: response.Data.TotalRecords,
                                    sumFilteredData: response.Data.Data?.length > 0 ? response.Data.SumFilterdData : 0
                                });
                            },
                            error => {
                                this.patchState({ getOrderLoading: false });
                            }
                        )
                    )
                )
            )
    );



    readonly getOrderListTemp = this.effect((param$: Observable<SearchOrderTempRequest>) => param$.pipe(
        tap(() => this.patchState({ getOrderLoading: true })),
        switchMap((param) => this.orderService.getOrderByUser(param.req).pipe(
            tapResponse((response: ApiResponse<PaginatedResult<OrderResponse>>) => {
                param.callBack(response?.Data.Data);
                                
                this.patchState({
                    orderListTemp: param?.req.isTemp == true ? response.Data.Data : this.state().orderListTemp,
                    getOrderLoading: false,
                    totalOrder: response.Data.TotalRecords,
                });

            }, error => {
                this.patchState({ getOrderLoading: false });
            })
        ))
    ));

    readonly getYearsList = this.effect((param$: Observable<void>) => param$.pipe(
        tap(() => this.patchState({ getOrderLoading: true })),
        switchMap((param) => this.orderService.getMonth().pipe(
            tapResponse((response: ApiResponse<number[]>) => {
                this.patchState({
                    years: response.Data,
                    getOrderLoading: false,
                });

            }, error => {
                this.patchState({ getOrderLoading: false });
            })
        ))
    ));

    readonly getMaxSoHd = this.effect((param$: Observable<void>) => param$.pipe(
        tap(() => this.patchState({ getOrderLoading: true })),
        switchMap((param) => this.orderService.getMaxSoHd().pipe(
            tapResponse((response: ApiResponse<any>) => {
                this.patchState({
                    maxSoHd: response.Data,
                    getOrderLoading: false,
                });

            }, error => {
                this.patchState({ getOrderLoading: false });
            })
        ))
    ));

    async loadMaxSoHd() {
        const value = await lastValueFrom(this.orderService.getMaxSoHd());
        return value;
    }
    readonly createOrder = this.effect((param$: Observable<CreateOrderRequest>) => param$.pipe(
        tap(() => this.patchState({ getFormOrderLoading: true })),
        switchMap((param) => this.orderService.createOrder(param).pipe(
            tapResponse((response) => {
                this.patchState({ getFormOrderLoading: false });
                void this.router.navigate(['ecommerce']);
            }, error => {
                // console.log(error);
                this.toastr.error("Lỗi hệ thống");

            })
        ))
    ));

    readonly getDetailOrder = this.effect((param$: Observable<string>) => param$.pipe(
        tap(() => {
            this.patchState({ getFormOrderLoading: true })
            this.loadingService.show()
        }),
        switchMap((param) => this.orderService.getOrder(param).pipe(
            tapResponse((response: ApiResponse<OrderDetailResponse>) => {
                var mau = getKeyStorage()?.mauHd;
                var kyHieu = getKeyStorage()?.kyHieuHd;
                CusStorageManager.saveToLocalStorage(`${mau}`, response.Data.MAUFULLHD);
                CusStorageManager.saveToLocalStorage(`${kyHieu}`, response.Data.KYHIEU_HD);

                this.patchState({ getFormOrderLoading: false, orderInfo: response.Data });
                this.loadingService.hide()

            }, (error: any) => {
                this.toastr.error(`${error.error.Message}`);
                this.createOrderStore.setFieldStore({ key: 'isLoadingBtn', data: false });
                this.loadingService.hide()
            })
        ))
    ));


    readonly deleteOrder = this.effect((param$: Observable<DeleteOrderEffectParams>) => param$.pipe(
        tap(() => {
            this.patchState({ isSuccessDeleted: false })
            this.loadingService.show()
        }),
        switchMap(({ orderIds, onSuccess, onError }) => this.orderService.deleteOrder(orderIds).pipe(
            tapResponse((response) => {
                if (response.StatusCode == 200) {
                    this.patchState({ isSuccessDeleted: true });
                    if (response.Data?.Error?.OrderIds.length > 0) {
                        onError?.("Hóa đơn đã có mã cơ quan thuế");

                    } else {
                        onSuccess?.();
                    }
                    this.loadingService.hide()

                }
            }, (error: any) => {
                onError?.(error?.error?.Message ?? "Lỗi hệ thống");
                this.loadingService.hide()

            })
        ))
    ));

    readonly changeStatusOrder = this.effect((param$: Observable<ChangeStatusOrder>) => param$.pipe(
        tap(() => {
            this.patchState({ isSuccessDeleted: false })
            this.loadingService.show()
        }),
        switchMap(({ req, onSuccess, onError }) => this.orderService.changeStatus(req).pipe(
            tapResponse((response) => {
                if (response.StatusCode == 200) {
                    this.patchState({ isSuccessDeleted: true });
                    const msg: any[] = [{ severity: 'success', detail: 'Xóa thành công' }];

                    onSuccess?.(msg);
                    this.loadingService.hide()
                }
            }, error => {
                const msg: any[] = [{ severity: 'error', detail: 'Thất bại' }];

                onError?.(msg);
                this.loadingService.hide()

            })
        ))
    ));


    readonly printPdf = this.effect((param$: Observable<PrintPdfReq>) => param$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        switchMap((param) => this.orderService.printPdf(param.req).pipe(
            tapResponse((response: ApiResponse<string>) => {
                this.patchState({ base64Url: response.Data });
                const msg: any[] = [{ severity: 'success', detail: "" }];
                param.onSuccess(msg)
                this.loadingService.hide()


            }, (error: any) => {
                // console.log(error);
                const msg: any[] = [{ severity: 'error', detail: error?.error.Message }];
                param.onFail(msg)
                this.loadingService.hide()
            })
        ))
    ));


    get createOrderStore(): CreateOrderStore {
        return this.injector.get(CreateOrderStore);
    }
    readonly updateOrderInfo = this.updater((state: any, data: any) => {
        return { ...state, orderInfo: data };
    });
    readonly setFieldStore = this.updater((state: any, { key, data }: { key: string, data: any }) => {
        return { ...state, [key]: data };
    });
}
