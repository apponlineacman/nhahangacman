import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { HttpService } from './http-method.service';
import { environment } from '../../../../environments/enviroment';
import { SearchCategoryRequest } from 'app/core/models/request/sale/category/search-category-request';
import { CustomerCateogoryUpdate } from 'app/core/models/request/sale/category/customer/create-customer-category';

@Injectable({
    providedIn: 'root'
})
export class CategoryService {
    private apiUrl = environment.apiUrl + '/v1/category';
    constructor(
        private http: HttpService
    ) {

    }

    searchCategory(request: SearchCategoryRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/search", body);
    }

    createCategory(request: any): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/create", body);
    }

    getCategory(request: string): Observable<any> {
        return this.http.get(this.apiUrl + `/getbyid/${request}`);
    }

    updateCategory(request: CustomerCateogoryUpdate): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + `/update/${request.ID}`, body);
    }

    delete(request: any): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.delete(this.apiUrl + "/delete", body);
    }
    // getConfig(type: string): Observable<any> {
    //     return this.http.get(`${this.apiUrl}/getConfig/?type=${type}`);
    // }

    // countDataReport(request: SearchDataReportRequest): Observable<any> {
    //     const body = JSON.stringify(request);
    //     return this.http.post(this.apiUrl + "/charts/eod/usebigreport", body);
    // }
}