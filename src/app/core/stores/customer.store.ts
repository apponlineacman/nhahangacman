import { ComponentStore } from '@ngrx/component-store';

import { Inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';

import { filter, Observable, switchMap, tap, withLatestFrom } from 'rxjs';

import { tapResponse } from '@ngrx/operators';
import { ApiResponse } from '../models/api-response';
import { CustomerService } from '../services/api/customer.service';
import { CustomerResponse } from '../models/response/sale/customer-response';
import { CreateCustomerReq, DeleteCustomerReq, UpdateCustomerReq } from '../models/request/sale/customer/create-customer-request';
import { SearchCustomerRequest } from '../models/request/sale/search-customer-request';
import { PaginatedResult } from '../models/page-response';
import { LoadingService } from '../services/loading.service';
declare var $: any;

export interface CustomerState {
    isSuccess: any;
    data: any;
    customerList: any;
    totalCustomer: any;
    item: any;
    currentCustomerId: any;//CHỈ PHỤC VỤ cho màn thêm ms trong create order
    isLoading: any;
    isGetAllData: any;
    groupSelected:any;
}

@Injectable({ providedIn: 'root' })
export class CustomerStore extends ComponentStore<CustomerState> {
    constructor(
        private router: Router,
        private customerService: CustomerService,
        @Inject(LoadingService) private loadingService: LoadingService,

    ) {

        super(<CustomerState><unknown>{
            isSuccess: null
        });

    }

    readonly getCurrentCustomer$ = this.select((state) => state.item);
    readonly getCurrentCustomerId$ = this.select((state) => state.currentCustomerId);
    readonly getCustomerList$ = this.select((state) => state.customerList);
    readonly getTotalCustomer$ = this.select((state) => state.totalCustomer);
    readonly isLoading$ = this.select((state) => state.isLoading);
    readonly getGroupSelected$ = this.select((state) => state.groupSelected);


    readonly customerVm$ = this.select(
        this.getCurrentCustomer$,
        this.getCurrentCustomerId$,
        this.getCustomerList$,
        this.getTotalCustomer$,
        this.isLoading$,
        (currentCustomer, currentCustomerId, customerList, totalCustomer, isLoading) => ({ currentCustomer, currentCustomerId, customerList, totalCustomer,isLoading }));

    readonly getCustomerListMobile = this.effect(
        (param$: Observable<SearchCustomerRequest>) =>
            param$.pipe(
                tap(() => {
                    this.patchState({ isLoading: true })
                }),
                withLatestFrom(
                    this.select(state => ({
                        isGetAllData: state.isGetAllData,
                        customerList: state.customerList,
                    }))
                ),
                filter(([param, state]) => {
                    // Chỉ chạy tiếp nếu chưa lấy hết dữ liệu
                    
                    return !state.isGetAllData;
                }),
                switchMap(([param, state]) =>
                    this.customerService.searchCustomer(param).pipe(
                        tapResponse(
                            (response: ApiResponse<PaginatedResult<CustomerResponse>>) => {
                                const totalPages = Math.ceil(
                                    response.Data.TotalRecords / response.Data.PageSize
                                );
                                const hasMore =
                                    totalPages === param.PageNumber ||
                                        param.PageNumber > totalPages
                                        ? false
                                        : true;

                                

                                this.patchState({
                                    customerList: [
                                        ...(state.customerList || []),
                                        ...response.Data.Data,
                                    ],
                                    isLoading: false,
                                    isGetAllData: !hasMore,
                                    totalCustomer: response.Data.TotalRecords,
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


    readonly getCustomerList = this.effect((param$: Observable<SearchCustomerRequest>) => param$.pipe(
        tap(() => this.patchState({ isLoading: true })),
        switchMap((param) => this.customerService.searchCustomer(param).pipe(
            tapResponse((response: ApiResponse<PaginatedResult<CustomerResponse>>) => {

                this.patchState({
                    customerList: response.Data.Data || [],
                    isLoading: false,
                    totalCustomer: response.Data.TotalRecords,
                });

            }, error => {
                this.patchState({ isLoading: false });
            })
        ))
    ));

    readonly setCurrentCustomer = this.updater((state, { key, value }: { key: string, value: string | undefined }) => {
        return { ...state, [key]: value };
    });


    readonly createCustomer = this.effect((param$: Observable<CreateCustomerReq>) => param$.pipe(
        tap(() => {
            this.loadingService.show();
        }),
        switchMap((param) => this.customerService.createCustomer(param.req).pipe(
            tapResponse((response: ApiResponse<string>) => {

                const msg: any[] = [{ severity: 'success', detail: 'Thêm mới thành công' }];
                if (response.StatusCode == 200) {
                    param.onSuccess?.(msg);
                    this.patchState({ currentCustomerId: response.Data });
                    this.loadingService.hide();
                }
            }, (error: any) => {

                const msg: any[] = [{ severity: 'error', detail: (error?.error.Message + (error?.error.Data != null ? error?.error?.Data[0]?.Messages[0] : '')) }];
                param.onSuccess?.(msg);
                this.loadingService.hide();

                // console.log(error);
            })
        ))
    ));

    readonly updateCustomer = this.effect((param$: Observable<UpdateCustomerReq>) => param$.pipe(
        tap(() => {
            this.loadingService.show();
        }),
        switchMap((param) => this.customerService.updateCustomer(param.req).pipe(
            tapResponse((response: ApiResponse<CustomerResponse>) => {
                const msg: any[] = [{ severity: 'success', detail: 'Cập nhật thành công' }];
                if (response.StatusCode == 200) {
                    param.onSuccess?.(msg);
                    this.patchState({ currentCustomerId: response.Data?.ID });
                    this.loadingService.hide();

                }
            }, (error: any) => {

                const msg: any[] = [{ severity: 'error', detail: (error?.error.Message + (error?.error.Data != null ? error?.error?.Data[0]?.Messages[0] : '')) }];
                param.onSuccess?.(msg);
                this.loadingService.hide();
                // console.log(error);
            })
        ))
    ));

    readonly getDetailCustomer = this.effect((param$: Observable<string>) => param$.pipe(
        tap(() => {
            this.loadingService.show();
        }),
        switchMap((param) => this.customerService.getCustomer(param).pipe(
            tapResponse((response: ApiResponse<CustomerResponse>) => {
                if (response.StatusCode == 200) {
                    this.patchState({ item: response.Data, currentCustomerId: response.Data?.ID });
                    this.loadingService.hide();
                }
            }, error => {
                // console.log(error);

                this.loadingService.hide();

            })
        ))
    ));
    readonly setFieldStore = this.updater((state: any, { key, data }: { key: string, data: any }) => {
        return { ...state, [key]: data };
    });

    readonly deleteCustomer = this.effect((param$: Observable<DeleteCustomerReq>) => param$.pipe(
        tap(() => {
            this.loadingService.show();
        }),
        switchMap(({ customerIds, onSuccess, onError }) => this.customerService.delete(customerIds).pipe(
            tapResponse((response) => {
                const msg: any[] = [{ severity: 'success', detail: 'Xóa thành công' }];

                if (response.StatusCode == 200) {
                    onSuccess?.();
                    this.loadingService.hide();

                }
            }, (error:any) => {
                
                const msg: any[] = [{ severity: 'error', detail: error?.error.Message}];
                // console.log(error);
                onError?.(msg);
                this.loadingService.hide();

            })
        ))
    ));
}
