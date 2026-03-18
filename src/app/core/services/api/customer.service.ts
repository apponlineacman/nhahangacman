import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SearchCustomerRequest } from '../../models/request/sale/search-customer-request';
import { HttpService } from './http-method.service';
import { environment } from '../../../../environments/enviroment';
import { CreateCustomerRequest, UpdateCustomerRequest } from 'app/core/models/request/sale/customer/create-customer-request';

@Injectable({
    providedIn: 'root'
})
export class CustomerService {
    private apiUrl = environment.apiUrl + '/v1/customer';

    constructor(private http: HttpService) {}

    // ========== CÁC METHOD CŨ (GIỮ NGUYÊN) ==========

    searchCustomer(request: SearchCustomerRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/search", body);
    }

    createCustomer(request: CreateCustomerRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/create", body);
    }

    updateCustomer(request: UpdateCustomerRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + `/update/${request.ID}`, body);
    }

    getCustomer(request: string): Observable<any> {
        return this.http.get(this.apiUrl + `/getbyid/${request}`);
    }

    delete(request: any): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.delete(this.apiUrl + `/delete`, body);
    }

    // ========== METHOD MỚI CHO NHÀ HÀNG ==========

    getAllCustomers(): Observable<any> {
        return this.http.get(this.apiUrl + '/list');
    }
}