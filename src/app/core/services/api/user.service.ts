import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
// import { SearchBillRequest } from '../../models/request/search-bill-request';
// import { CreateBillRequest } from '../../models/request/create-bill-request';
import { HttpService } from './http-method.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/enviroment';
import { CreateUserRequest, SearchUserRequest, UpdateUserRequest } from 'app/core/models/request/user/user-search-request';

@Injectable({
    providedIn: 'root'
})
export class UserService {
    private apiUrl = environment.apiUrl + '/v1/user';

    constructor(
        private http: HttpService,
        private httpClient: HttpClient
    ) {

    }

    searchUser(request: SearchUserRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/search", body);
    }

    createUser(request: CreateUserRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/create", body);
    }

    getUser(request: string): Observable<any> {
        return this.http.get(this.apiUrl + `/getbyid/${request}`);
    }

    update(request: UpdateUserRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + `/update/${request.ID}`, body);
    }

    delete(request: any): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.delete(this.apiUrl + "/delete", body);
    }


}