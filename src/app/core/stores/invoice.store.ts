import { ComponentStore } from '@ngrx/component-store';

import { switchMap, tap } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { tapResponse } from '@ngrx/operators';
import { Observable } from 'rxjs';
import { InvoiceService } from '../services/api/invoice.service';
import { InvoiceDefaultService } from '../services/api/invoice-default.service';
import { SearchInvoiceRequest } from '../models/request/invoice/invoice-request';
import { PaginatedResult } from '../models/page-response';
import { ApiResponse } from '../models/api-response';
import { CreateInvoiceRequest } from '../models/request/invoice/create-invoice-request';
import { InvoiceResponse } from '../models/response/invoice/invoice-response';
import { InvoiceDefaultResponse } from '../models/response/invoice/invoice-default-response';
import { InvoiceDetailResponse } from '../models/response/invoice/invoice-detail-response copy';
import { openPdf } from '@shared/utils/utils';

export interface InvoiceState {
    getInvoiceLoading: boolean;
    totalInvoice: number;
    invoiceList: InvoiceResponse[];

    //invoice create screeen
    getDefaultInvoiceLoading: boolean;
    totalDefaultInvoice: number;
    invoiceDefaultList: InvoiceDefaultResponse[];

    //form invoice
    getFormInvoiceLoading: boolean;
    invoiceInfo: any

}

@Injectable({ providedIn: 'root' })
export class InvoiceStore extends ComponentStore<InvoiceState> {
    constructor(
        private invoiceService: InvoiceService,
        private invoiceDefaultService: InvoiceDefaultService,
        private router: Router
    ) {
        super(<InvoiceState>{
            getInvoiceLoading: false,
            invoiceList: [],
            totalInvoice: 0,
            //invoice default list
            getDefaultInvoiceLoading: false,
            invoiceDefaultList: [],
            totalDefaultInvoice: 0,
            // form invoice
            getFormInvoiceLoading: false,
            invoiceInfo: null
        });
    }

    readonly invoiceist$ = this.select((state) => state.invoiceList);
    readonly totalInvoice$ = this.select((state) => state.totalInvoice);
    readonly getInvoiceLoading$ = this.select((state) => state.getInvoiceLoading);

    // invoice default list
    readonly defaultInvoiceList$ = this.select((state) => state.invoiceDefaultList);
    readonly totalDefaultInvoice$ = this.select((state) => state.totalDefaultInvoice);
    readonly getDefaultInvoiceLoading$ = this.select((state) => state.getDefaultInvoiceLoading);
    // editedit
    readonly getInfoInvoice$ = this.select((state) => state.invoiceInfo);
    readonly setInfoInvoice = this.updater((state, invoiceInfo: any) => {
        // const newSelectedHeader = new Set(state.selectedHeader);
        return {
            ...state,
            invoiceInfo: invoiceInfo,
        };
    });

    readonly dataInvoiceVm$ = this.select(
        this.invoiceist$, this.totalInvoice$, this.getInvoiceLoading$, (invoiceList, totalInvoice, getInvoiceLoading) => ({
            invoiceList,
            totalInvoice,
            getInvoiceLoading,

        })
    );

    readonly dataDefaultInvoiceVm$ = this.select(
        this.defaultInvoiceList$, this.totalDefaultInvoice$, this.getDefaultInvoiceLoading$, (defaultInvoiceList, totalDefaultInvoice, getDefaultInvoiceLoading) => ({
            defaultInvoiceList,
            totalDefaultInvoice,
            getDefaultInvoiceLoading,
        })
    );

    readonly getInvoiceList = this.effect((param$: Observable<SearchInvoiceRequest>) => param$.pipe(
        tap(() => this.patchState({ getInvoiceLoading: true })),
        switchMap((param) => this.invoiceService.getInvoiceByUser(param).pipe(
            tapResponse((response: ApiResponse<PaginatedResult<InvoiceResponse>>) => {
                this.patchState({
                    invoiceList: response.Data.Data || [],
                    getInvoiceLoading: false,
                    totalInvoice: response.Data.TotalRecords
                });
            }, error => {
                this.patchState({ getInvoiceLoading: false });
            })
        ))
    ));

    readonly getInvoiceListDefault = this.effect((param$: Observable<SearchInvoiceRequest>) => param$.pipe(
        tap(() => this.patchState({ getDefaultInvoiceLoading: true })),
        switchMap((param) => this.invoiceDefaultService.getDefaultInvoice(param).pipe(
            tapResponse((response: ApiResponse<PaginatedResult<InvoiceDefaultResponse>>) => {
                
                this.patchState({
                    invoiceDefaultList: response.Data.Data || [],
                    getDefaultInvoiceLoading: false,
                    totalDefaultInvoice: response.Data.TotalRecords
                });
            }, error => {
                this.patchState({ getDefaultInvoiceLoading: false });
            })
        ))
    ));


    readonly createInvoice = this.effect((param$: Observable<CreateInvoiceRequest>) => param$.pipe(
        tap(() => this.patchState({ getFormInvoiceLoading: true })),
        switchMap((param) => this.invoiceService.createInvoice(param).pipe(
            tapResponse((response) => {
                console.log('create InvoiceInvoice', response);
                this.patchState({ getFormInvoiceLoading: false });
                void this.router.navigate(['invoice']);
            }, error => {
                // console.log(error);
            })
        ))
    ));

    readonly getDetailInvoice = this.effect((param$: Observable<string>) => param$.pipe(
        tap(() => this.patchState({ getFormInvoiceLoading: true })),
        switchMap((param) => this.invoiceService.getInvoice(param).pipe(
            tapResponse((response: ApiResponse<InvoiceDetailResponse>) => {
                var item = { userInvoice: { ...response.Data } }

                this.patchState({ getFormInvoiceLoading: false, invoiceInfo: item });
            }, error => {
                // console.log(error);
            })
        ))
    ));

    // readonly updateUser = this.effect((param$: Observable<EditUserRequest>) => param$.pipe(
    //     tap(() => this.patchState({getFormLoading: true})),
    //     switchMap((param) => this.httpUserService.update(param, String(param?.userId)).pipe(
    //         tapResponse((response) => {
    //             console.log('updateUser', response);
    //             this.patchState({getFormLoading: false});
    //             void this.router.navigate(['user']);
    //         }, error => {
    //             console.log(error);
    //         })
    //     ))
    // ));

    // readonly deleteUser = this.effect((param$: Observable<string>) => param$.pipe(
    //     tap(() => this.patchState({getFormLoading: true})),
    //     switchMap((param) => this.httpUserService._delete(param).pipe(
    //         tapResponse((response) => {
    //             console.log('deleteUser success');
    //             this.patchState({getFormLoading: false});
    //         }, error => {
    //             console.log(error);
    //         })
    //     ))
    // ));

    readonly printInvoice = this.effect((param$: Observable<any>) => param$.pipe(
        tap(() => this.patchState({ getFormInvoiceLoading: true })),
        switchMap((param) => this.invoiceService.printPdf(param).pipe(
            tapResponse(
                (response: string) => {
                    
                    openPdf(response)

                    this.patchState({ getFormInvoiceLoading: false });
                },
                (error) => {
                    // console.error('Print invoice error:', error);
                    this.patchState({ getFormInvoiceLoading: false });
                }
            )
        ))
    ));


}
