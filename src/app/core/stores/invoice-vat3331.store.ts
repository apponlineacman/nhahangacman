import { ComponentStore } from '@ngrx/component-store';

import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

import { filter, Observable, switchMap, tap, withLatestFrom } from 'rxjs';

import { tapResponse } from '@ngrx/operators';
import { ApiResponse } from '../models/api-response';
import { PaginatedResult } from '../models/page-response';
import { InvoiceVatService } from '../services/api/invoice-vat.service';
import { SearchInvoiceListRequest } from '../models/request/sale/invoicevat3331/search-invoice-request';
import { InvoiceVatResponse } from '../models/response/sale/invoice-vat-response';
import { OrderResponse } from '../models/response/sale/order-response';
import { OrderService } from '../services/api/order.service';
declare var $: any;

export interface InvoiceVatState {
    isSuccess: any;
    data: any;
    invoiceList: any;
    totalInvoiceVat: any;
    item: any;
    currentInvoiceId: any;
    isLoading: any;

    isEndGetAllOrderRecords: any;
}

@Injectable({ providedIn: 'root' })
export class InvoiceVatStore extends ComponentStore<InvoiceVatState> {

    constructor(
        private router: Router,
        private invoiceVat: InvoiceVatService,
        private orderService: OrderService
    ) {

        super(<InvoiceVatState><unknown>{
            isSuccess: null
        });

    }

    readonly getCurrentInvoiceVat$ = this.select((state) => state.item);
    readonly getCurrentInvoiceVatId$ = this.select((state) => state.currentInvoiceId);
    readonly getInvoiceVatList$ = this.select((state) => state.invoiceList);
    readonly getTotalInvoiceVat$ = this.select((state) => state.totalInvoiceVat);
    readonly getIsLoading$ = this.select((state) => state.isLoading);


    readonly invoiceVatVm$ = this.select(
        this.getCurrentInvoiceVat$,
        this.getCurrentInvoiceVatId$,
        this.getInvoiceVatList$,
        this.getTotalInvoiceVat$,
        this.getIsLoading$,
        (currentInvoice, currentInvoiceId, invoiceList, totalInvoice,isLoading) => ({ currentInvoice, currentInvoiceId, invoiceList, totalInvoice ,isLoading}));


    readonly getInvoiceVatList = this.effect((param$: Observable<SearchInvoiceListRequest>) => param$.pipe(
        tap(() => this.patchState({ isLoading: true })),
        switchMap((param) => this.invoiceVat.getData(param).pipe(
            tapResponse((response: ApiResponse<PaginatedResult<InvoiceVatResponse>>) => {

                this.patchState({
                    invoiceList: response.Data.Data || [],
                    isLoading: false,
                    totalInvoiceVat: response.Data.TotalRecords,
                });

            }, error => {
                this.patchState({ isLoading: false });
            })
        ))
    ));

    readonly getInvoiceHDDCTTList = this.effect((param$: Observable<SearchInvoiceListRequest>) => param$.pipe(
        tap(() => this.patchState({ isLoading: true })),
        switchMap((param) => this.orderService.getOrderDCTT(param).pipe(
            tapResponse((response: ApiResponse<PaginatedResult<OrderResponse>>) => {

                this.patchState({
                    invoiceList: response.Data.Data || [],
                    isLoading: false,
                    totalInvoiceVat: response.Data.TotalRecords,
                });

            }, error => {
                this.patchState({ isLoading: false });
            })
        ))
    ));

    readonly getInvoiceHDDCTTListMobile = this.effect(
        (param$: Observable<SearchInvoiceListRequest>) =>
            param$.pipe(
                tap(() => this.patchState({ isLoading: true })),
                withLatestFrom(
                    this.select(state => ({
                        isEndGetAllOrderRecords: state.isEndGetAllOrderRecords,
                        invoiceList: state.invoiceList,
                    }))
                ),
                filter(([param, state]) => {
                    // Chỉ chạy tiếp nếu chưa lấy hết dữ liệu
                    return !state.isEndGetAllOrderRecords;
                }),
                switchMap(([param, state]) =>
                    this.orderService.getOrderDCTT(param).pipe(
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
                                    invoiceList: [
                                        ...(state.invoiceList || []),
                                        ...response.Data.Data,
                                    ],
                                    isLoading: false,
                                    isEndGetAllOrderRecords: !hasMore,
                                    totalInvoiceVat: response.Data.TotalRecords,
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

    readonly setCurrentCustomer = this.updater((state, item: any) => {
        return { ...state, item: item };
    });
    readonly setInvoiceList = this.updater((state, item: any) => {
        return { ...state, invoiceList: item };
    });
    readonly setFieldStore = this.updater((state: any, { key, data }: { key: string, data: any }) => {
        return { ...state, [key]: data };
    });

    // readonly createCustomer = this.effect((param$: Observable<CreateCustomerReq>) => param$.pipe(
    //     switchMap((param) => this.customerService.createCustomer(param.req).pipe(
    //         tapResponse((response: ApiResponse<string>) => {

    //             const msg: any[] = [{ severity: 'success', detail: 'Thêm mới thành công' }];
    //             if (response.StatusCode == 200) {
    //                 param.onSuccess?.(msg);
    //                 this.patchState({ currentCustomerId: response.Data });

    //             }
    //         }, (error: any) => {
    //             const msg: any[] = [{ severity: 'error', detail: error?.error.ExceptionMessage }];

    //             param.onSuccess?.(msg);
    //             console.log(error);
    //         })
    //     ))
    // ));

    // readonly updateCustomer = this.effect((param$: Observable<UpdateCustomerReq>) => param$.pipe(
    //     switchMap((param) => this.customerService.updateCustomer(param.req).pipe(
    //         tapResponse((response: ApiResponse<CustomerResponse>) => {
    //             const msg: any[] = [{ severity: 'success', detail: 'Cập nhật thành công' }];
    //             if (response.StatusCode == 200) {
    //                 param.onSuccess?.(msg);
    //                 this.patchState({ currentCustomerId: response.Data?.ID });
    //             }
    //         }, (error: any) => {

    //             const msg: any[] = [{ severity: 'error', detail: error?.error.ExceptionMessage }];
    //             param.onSuccess?.(msg);
    //             console.log(error);
    //         })
    //     ))
    // ));

    // readonly getDetailCustomer = this.effect((param$: Observable<string>) => param$.pipe(
    //     switchMap((param) => this.customerService.getCustomer(param).pipe(
    //         tapResponse((response: ApiResponse<CustomerResponse>) => {
    //             if (response.StatusCode == 200) {
    //                 this.patchState({ item: response.Data });
    //             }
    //         }, error => {
    //             console.log(error);
    //         })
    //     ))
    // ));
}
