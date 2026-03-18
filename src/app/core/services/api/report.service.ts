import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { HttpService } from './http-method.service';
import { environment } from '../../../../environments/enviroment';
import { ClientSession, CreateClientIdRequest, ReportDocument, SearchDataReportRequest } from 'app/core/models/request/sale/report/create-clientId-request';

@Injectable({
    providedIn: 'root'
})
export class ReportService {
    private apiUrl = environment.apiUrl + '/v1/reports';
    constructor(
        private http: HttpService
    ) {

    }

    createClientId(request: CreateClientIdRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/clients", body);
    }

    countDataReport(request: SearchDataReportRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/charts/eod/usebigreport", body);
    }

    getParameter(clientId: string, request: ClientSession): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + `/clients/${clientId}/parameters`, body);
    }

    createInstance(clientId: string, request: ClientSession): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + `/clients/${clientId}/instances`, body);
    }

    createDocument(clientId: string, instanceId: string, request: ReportDocument): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + `/clients/${clientId}/instances/${instanceId}/documents`, body);
    }

    checkInforDocument(clientId: string, instanceId: string, documentId: string): Observable<any> {
        return this.http.get(`${this.apiUrl}/clients/${clientId}/instances/${instanceId}/documents/${documentId}/info`);
    }

    getHtmlReport(clientId: string, instanceId: string, documentId: string, page: number): Observable<any> {
        return this.http.get(`${this.apiUrl}/clients/${clientId}/instances/${instanceId}/documents/${documentId}/pages/${page}`);
    }

    printPdf(clientId: string, instanceId: string, documentId: string, page: number): Observable<any> {
        return this.http.get(`${this.apiUrl}/clients/${clientId}/instances/${instanceId}/documents/${documentId}?response-content-disposition=inline`);
    }
}