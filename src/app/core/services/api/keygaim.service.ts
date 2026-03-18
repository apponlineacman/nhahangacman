import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { HttpService } from './http-method.service';
import { environment } from '../../../../environments/enviroment';
import { CreateClientIdRequest } from 'app/core/models/request/sale/report/create-clientId-request';
import { UpdateDaiDienRequest } from 'app/core/models/request/donvi/create-donvi-request';

@Injectable({
    providedIn: 'root'
})
export class KeyGaimService {
    private apiUrl = environment.apiUrl + '/v1/keygame';
    constructor(
        private http: HttpService
    ) {

    }

    createClientId(request: CreateClientIdRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/clients", body);
    }


    getConfig(type: string): Observable<any> {
        return this.http.get(`${this.apiUrl}/getConfig/?type=${type}`);
    }

    updateInfo(request: UpdateDaiDienRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/update-info", body);
    }


}