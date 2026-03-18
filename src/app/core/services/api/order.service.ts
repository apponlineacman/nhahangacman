import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { HttpService } from './http-method.service';
import { environment } from '../../../../environments/enviroment';
import { SearchOrderRequest } from '../../models/request/sale/search-order-request';
import { CreateOrderRequest, CreateSignXmlRequest, OrderDelete, PrintPdfRequest, SignOrder } from '../../models/request/sale/create-order-request';
import { SearchInvoiceListRequest } from 'app/core/models/request/sale/invoicevat3331/search-invoice-request';

@Injectable({
    providedIn: 'root'
})
export class OrderService {
    private apiUrl = environment.apiUrl + '/v1/order';
    constructor(
        private http: HttpService
    ) {

    }

    getOrderByUser(request: SearchOrderRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/search", body);
    }

    signAllInvoice(request: SignOrder): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/sign-all-invoice", body);
    }

    checkPresigning(request: SignOrder): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/is-check-presigning", body);
    }

    getOrderDCTT(request: SearchInvoiceListRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/searchttdc", body);
    }

    createOrder(request: CreateOrderRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/create", body);
    }

    signUsbToken(shopId: string): Observable<any> {
        return this.http.get(this.apiUrl + `/sign-usb-token/${shopId}`);
    }


    signXml(request: CreateSignXmlRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/sign-xml", body);
    }

    changeStatus(request: OrderDelete): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/checkout", body);
    }

    saveConfigInvoice(request: FormData): Observable<any> {
        return this.http.post(this.apiUrl + "/save", request);
    }

    getOrder(id: string): Observable<any> {
        return this.http.get(`${this.apiUrl}/getbyid/${id}`);
    }

    pollUsbToken(): Observable<any> {
        return this.http.get(`${this.apiUrl}/poll-status-usbtoken`);
    }

    getMaxSoHd(): Observable<any> {
        return this.http.get(`${this.apiUrl}/get-maxsohd`);
    }

    getStatusOrder(id: string, type: string): Observable<any> {
        return this.http.get(`${this.apiUrl}/get-status/${id}/${type}`);
    }

    getStatusMobifone(id: string): Observable<any> {
        return this.http.get(`${this.apiUrl}/get-status/${id}`);
    }
    getMonth(): Observable<any> {
        return this.http.get(`${this.apiUrl}/getmonth`);
    }

    printInvoice(request?: any): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/pdf/generate", body);
    }

    printPdf(request?: PrintPdfRequest): Observable<any> {
        return this.http.get(this.apiUrl + `/printPdf/${request?.id}/${request?.type}/${request?.inchuyendoi}/${request?.removeInvoice}`);
    }


    deleteOrder(request: any): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.delete(this.apiUrl + "/delete", body);
    }
}