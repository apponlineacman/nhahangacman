import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
// import { SearchBillRequest } from '../../models/request/search-bill-request';
// import { CreateBillRequest } from '../../models/request/create-bill-request';
import { HttpService } from './http-method.service';
import { environment } from '../../../../environments/enviroment';
import { UpdateDonviRequest } from 'app/core/models/request/donvi/create-donvi-request';

@Injectable({
    providedIn: 'root'
})
export class UnitService {
    private apiUrl = environment.apiUrl + '/v1/donvi';
    private api = 'https://production.cas.so/address-kit/2025-07-01/provinces';

    constructor(
        private http: HttpService,
    ) {
    }

    getUnit(): Observable<any> {
        return this.http.get(this.apiUrl + "/getbyid/1");
    }

    getProvinces(): Observable<any> {
        return this.http.get(this.api);
    }


    update(request: UpdateDonviRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + `/update/${request.Id}`, body);
    }
}