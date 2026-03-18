import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from './http-method.service';
import { environment } from '../../../../environments/enviroment';
import { SearchProductRequest } from '../../models/request/sale/search-product-request';
import { ProductCreate, ProductUpdate } from 'app/core/models/request/sale/product/create-product-request';

@Injectable({
    providedIn: 'root'
})
export class ProductService {
    private apiUrl = environment.apiUrl + '/v1/product';

    constructor(private http: HttpService) {}

    // ========== CÁC METHOD CŨ (GIỮ NGUYÊN) ==========

    searchProduct(request: SearchProductRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/search", body);
    }

    getProduct(request: string): Observable<any> {
        return this.http.get(this.apiUrl + `/getbyid/${request}`);
    }

    createProduct(request: ProductCreate): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/create", body);
    }

    createProductImage(request: any): Observable<any> {
        return this.http.post(this.apiUrl + "/create-form", request);
    }

    delete(request: any, year: number): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.delete(this.apiUrl + `/delete/${year}`, body);
    }

    update(request: ProductUpdate): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + `/update/${request.ID}`, body);
    }

    updateImage(request: any, id: string): Observable<any> {
        return this.http.post(this.apiUrl + `/update-form/${id}`, request);
    }

    getTonKho(req: string): Observable<any> {
        return this.http.get(this.apiUrl + `/get_sl_ton/${req}`);
    }

    getListProductsTonKho(request: SearchProductRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/list_tonkho", body);
    }

    // ========== METHOD MỚI CHO NHÀ HÀNG ==========

    getAllProducts(): Observable<any> {
        return this.http.get(this.apiUrl + '/list');
    }
}