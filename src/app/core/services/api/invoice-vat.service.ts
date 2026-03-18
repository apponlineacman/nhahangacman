import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { HttpService } from './http-method.service';
import { environment } from '../../../../environments/enviroment';
import { SearchInvoiceListRequest } from 'app/core/models/request/sale/invoicevat3331/search-invoice-request';

@Injectable({
    providedIn: 'root'
})
export class InvoiceVatService {
    private apiUrl = environment.apiUrl + '/v1/invoiceVat';
    constructor(
        private http: HttpService
    ) {

    }

    getData(request: SearchInvoiceListRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/search", body);
    }

    // createOrder(request: CreateOrderRequest): Observable<any> {
    //     const body = JSON.stringify(request);
    //     return this.http.post(this.apiUrl + "/create", body);
    // }

    // saveConfigInvoice(request: FormData): Observable<any> {
    //     return this.http.post(this.apiUrl + "/save", request);
    // }

    // getOrder(id: string): Observable<any> {
    //     return this.http.get(`${this.apiUrl}/getbyid/${id}`);
    // }

    // getMonth(): Observable<any> {
    //     return this.http.get(`${this.apiUrl}/getmonth`);
    // }

    // printInvoice(request?: any): Observable<any> {
    //     const body = JSON.stringify(request);
    //     return this.http.post(this.apiUrl + "/pdf/generate", body);
    // }

    // printPdf(request?: PrintPdfRequest): Observable<any> {
    //     return this.http.get(this.apiUrl + `/printPdf/${request?.id}/${request?.type}/${request?.inchuyendoi}/${request?.removeInvoice}`);
    // }


    // deleteOrder(request: any): Observable<any> {
    //     const body = JSON.stringify(request);
    //     return this.http.delete(this.apiUrl + "/delete", body);
    // }
}