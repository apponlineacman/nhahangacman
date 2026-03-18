import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SearchInvoiceRequest } from '../../models/request/invoice/invoice-request';
import { CreateInvoiceRequest } from '../../models/request/invoice/create-invoice-request';
import { HttpService } from './http-method.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth.service';
import { environment } from '../../../../environments/enviroment';

@Injectable({
    providedIn: 'root'
})
export class InvoiceService {
    private apiUrl = environment.apiUrl + '/v1/invoice';

    itemSeller: any = []
    itemBuyer: any = []

    constructor(
        private httpClient: HttpClient,
        private http: HttpService,
        private authService: AuthService
    ) {}

    // ========== CÁC METHOD CŨ (GIỮ NGUYÊN) ==========

    getInvoiceByUser(request: SearchInvoiceRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/search", body);
    }

    createInvoice(request: CreateInvoiceRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/create", body);
    }

    saveConfigInvoice(request: FormData): Observable<any> {
        const token = this.authService.getToken();
        const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
        return this.httpClient.post(this.apiUrl + "/save", request, { headers });
    }

    getInvoice(id: string): Observable<any> {
        return this.http.get(`${this.apiUrl}/${id}`);
    }

    printInvoice(request?: any): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/pdf/generate", body);
    }

    printPdf(request?: any): Observable<any> {
        return this.http.get(this.apiUrl + `/pdf/generate/${request}`);
    }

    printInvoiceMain(request?: any) {
        window.open('https://localhost:44310/api/auth/pdf/generate', '_blank');
        this.httpClient.get('https://localhost:44310/api/auth/pdf/generate', {
            responseType: 'blob',
        }).subscribe(blob => {
            const fileURL = URL.createObjectURL(blob);
            window.open(fileURL, '_blank');
        });
    }

    // ========== METHOD MỚI CHO NHÀ HÀNG ==========

    getInvoiceByTable(tableId: number): Observable<any> {
        return this.http.get(`${this.apiUrl}/by-table/${tableId}`);
    }

    getInvoiceItems(invoiceId: number): Observable<any> {
        return this.http.get(`${this.apiUrl}/${invoiceId}/items`);
    }

    addInvoiceItem(invoiceId: number, item: { productId: number; quantity: number; unitPrice: number }): Observable<any> {
        return this.http.post(`${this.apiUrl}/${invoiceId}/items/add`, JSON.stringify(item));
    }

    updateInvoiceItem(invoiceId: number, itemId: number, item: { productId: number; quantity: number; unitPrice: number }): Observable<any> {
        return this.http.post(`${this.apiUrl}/${invoiceId}/items/update/${itemId}`, JSON.stringify(item));
    }

    deleteInvoiceItem(invoiceId: number, itemId: number): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${invoiceId}/items/delete/${itemId}`, '');
    }

    updateInvoiceCustomer(invoiceId: number, data: {
        customerName?: string;
        customerPhone?: string;
        customerTaxCode?: string;
        customerIdCard?: string;
        customerEmail?: string;
        customerAddress?: string;
    }): Observable<any> {
        return this.http.post(`${this.apiUrl}/${invoiceId}/update-customer`, JSON.stringify(data));
    }

    checkout(invoiceId: number, endTime: Date): Observable<any> {
        return this.http.post(`${this.apiUrl}/${invoiceId}/checkout`, JSON.stringify({ endTime }));
    }

    deleteInvoice(invoiceId: number): Observable<any> {
        return this.http.delete(`${this.apiUrl}/delete/${invoiceId}`, '');
    }
}