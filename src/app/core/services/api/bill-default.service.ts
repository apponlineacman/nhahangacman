import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
// import { SearchBillRequest } from '../../models/request/search-bill-request';
import { HttpService } from './http-method.service';
import { environment } from '../../../../environments/enviroment';
import { SearchBillRequest } from '../../models/request/bill/search-bill-request';

@Injectable({
    providedIn: 'root'
})
export class BillDefaultService {
    private apiUrl = environment.apiUrl + '/v1/bill-template';
    constructor(private http: HttpService,
    ) {

    }

    getDefaultInvoice(request: SearchBillRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/search", body);
    }
}