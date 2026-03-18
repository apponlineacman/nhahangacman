import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { HttpService } from './http-method.service';
import { environment } from '../../../../environments/enviroment';
import { CountSaleRequest } from 'app/core/models/request/dashboard/count-sale-request';
import { ReportSaleRequest } from 'app/core/models/request/dashboard/report-sale-request';

@Injectable({
    providedIn: 'root'
})
export class DashboardService {
    private apiUrl = environment.apiUrl + '/v1/dashboard';
    constructor(
        private http: HttpService
    ) {

    }

    getCountSaleStatic(request: CountSaleRequest): Observable<any> {
        return this.http.get(`${this.apiUrl}/count?PurchaseDateFrom=${request.PurchaseDateFrom}&PurchaseDateTo=${request.PurchaseDateTo}&Month=${request.Month}`);
    }

    getReportSale(request: ReportSaleRequest): Observable<any> {
        return this.http.get(`${this.apiUrl}/report/chart/sale?Format=${request.Format}&IsDashboard=${request.IsDashboard}&ViewType=${request.ViewType}&Filter=${request.Filter}`);
    }

    getReportTopProduct(request: ReportSaleRequest): Observable<any> {
        return this.http.get(`${this.apiUrl}/report/chart/product?Format=${request.Format}&IsDashboard=${request.IsDashboard}&ViewType=${request.ViewType}&Type=${request.Type}&Filter=${request.Filter}`);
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

    // deleteOrder(request: any): Observable<any> {
    //     const body = JSON.stringify(request);
    //     return this.http.post(this.apiUrl + "/delete", body);
    // }
}