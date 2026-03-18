import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SearchInvoiceRequest } from '../../models/request/invoice/invoice-request';
import { HttpService } from './http-method.service';
import { environment } from '../../../../environments/enviroment';

@Injectable({
    providedIn: 'root'
})
export class InvoiceDefaultService {
    private apiUrl = environment.apiUrl + '/v1/invoicedefault';

    itemSeller: any = []
    itemBuyer: any = []
    constructor(
        private http: HttpService
    ) {

    }

    getDefaultInvoice(request: SearchInvoiceRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/search", body);
    }
}