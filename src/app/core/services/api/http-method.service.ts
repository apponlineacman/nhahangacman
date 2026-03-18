import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { UtilService } from '../util.service';

@Injectable({
    providedIn: 'root'
})
export class HttpService {


    constructor(private http: HttpClient,
        private utilService: UtilService
    ) {

    }

    post(url: string, content: any): Observable<any> {
        let headers = this.utilService.getAuthHeaders();
        // Nếu là FormData thì bỏ Content-Type (browser sẽ tự set)
        if (content instanceof FormData) {
            headers = headers.delete('Content-Type');
        }
        return this.http.post(url, content, {
            headers
        });
    }
    
    get(url: string): Observable<any> {
        const headers = this.utilService.getAuthHeaders();
        return this.http.get(url, {
            headers,
        });
    }
    getBlob(url: string): Observable<any> {
        const headers = this.utilService.getAuthHeaders();
        return this.http.get(url, {
            headers,
            responseType: 'blob'
        });
    }

    put(url: string, content: any): Observable<any> {
        const headers = this.utilService.getAuthHeaders();
        return this.http.put(url, content, {
            headers
        });
    }

    delete(url: string, body: any): Observable<any> {
        const headers = this.utilService.getAuthHeaders();
        return this.http.request('DELETE', url, {
            headers,
            body: body
        });
    }
}