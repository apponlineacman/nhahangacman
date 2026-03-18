import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from './http-method.service';
import { environment } from '../../../../environments/enviroment';
import { PermissionCreate, PermissionUpdate, SearchPermissionRequest } from 'app/core/models/request/permissions/search-permission-request';

@Injectable({
    providedIn: 'root'
})
export class PermissionService {
    private apiUrl = environment.apiUrl + '/v1/permission';

    constructor(
        private http: HttpService
    ) {

    }

    searchPermissions(request: SearchPermissionRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/search", body);
    }
    searchPermissionsJson(request: SearchPermissionRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/search-permissions", body);
    }

    getPermission(request: string): Observable<any> {
        return this.http.get(this.apiUrl + `/getbyid/${request}`);
    }

    createPermission(request: PermissionCreate): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/create", body);
    }

    createPermissionImage(request: any): Observable<any> {
        return this.http.post(this.apiUrl + "/create-form", request);
    }

    delete(request: any): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.delete(this.apiUrl + `/delete`, body);
    }

    update(request: PermissionUpdate): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + `/update/${request.ID}`, body);
    }


}