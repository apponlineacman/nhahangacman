import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from './http-method.service';
import { environment } from '../../../../environments/enviroment';
import { RoleCreate, RoleUpdate, SearchRoleRequest } from 'app/core/models/request/role/role-search-request';

@Injectable({
    providedIn: 'root'
})
export class RoleService {
    private apiUrl = environment.apiUrl + '/v1/role';

    constructor(
        private http: HttpService
    ) {

    }

    searchRole(request: SearchRoleRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/search", body);
    }

    getRole(request: string): Observable<any> {
        return this.http.get(this.apiUrl + `/getbyid/${request}`);
    }

    createRole(request: RoleCreate): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/create", body);
    }

    delete(request: any): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.delete(this.apiUrl + `/delete`, body);
    }

    update(request: RoleUpdate): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + `/update/${request.ID}`, body);
    }

    //    createProductImage(request: any): Observable<any> {
    //         return this.http.post(this.apiUrl + "/create-form", request);
    //     }

    //     updateImage(request: any,id:string): Observable<any> {        
    //         return this.http.post(this.apiUrl + `/update-form/${id}`, request);
    //     }
}