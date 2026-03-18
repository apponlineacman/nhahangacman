import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { HttpService } from './http-method.service';
import { HttpClient } from '@angular/common/http';

@Injectable({
    providedIn: 'root'
})
export class HddtService {
    private apiUrl = "https://hoadondientu.gdt.gov.vn:30000/category/public/dsdkts";
    constructor(
        private http: HttpService,
        private httpClient: HttpClient
    ) {

    }

    get(mst:string): Observable<any> {
        return this.httpClient.get(`${this.apiUrl}/${mst}/manager`);
    }
 
}