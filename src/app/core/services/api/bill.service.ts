import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
// import { SearchBillRequest } from '../../models/request/search-bill-request';
// import { CreateBillRequest } from '../../models/request/create-bill-request';
import { HttpService } from './http-method.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/enviroment';
import { SearchBillRequest } from '../../models/request/bill/search-bill-request';
import { CreateBillRequest, QrcodeRequest, SetDefaultBillRequest } from '../../models/request/bill/create-bill-request';

@Injectable({
    providedIn: 'root'
})
export class BillService {
    private apiUrl = environment.apiUrl + '/v1/bill';

    constructor(
        private http: HttpService,
        private httpClient: HttpClient
    ) {

    }

    getBillByUser(request: SearchBillRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/search", body);
    }

    createBill(request: CreateBillRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/create", body);
    }

    printerBill(req: string): Observable<any> {
        return this.http.post(this.apiUrl + "/print", JSON.stringify(req),);
    }

    printerBillPdft(req: any): Observable<any> {
        return this.http.post(this.apiUrl + "/print-pdf", JSON.stringify(req),);
    }

    setTemplateBill(req: SetDefaultBillRequest): Observable<any> {
        return this.http.post(this.apiUrl + "/setdefault", JSON.stringify(req),);
    }

    updateBill(id: string, request: CreateBillRequest): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.put(this.apiUrl + `/update/${id}`, body);
    }

    getBill(id: string, userId: number): Observable<any> {
        return this.http.get(`${this.apiUrl}/getbyid/${id}/${userId}`);
    }

    deleteBill(request: any): Observable<any> {
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/delete", body);
    }

    printBill(request?: any) {
        window.open(`${environment.apiUrl}/auth/html-to-pdf-bill`, '_blank');
        this.httpClient.get(`${environment.apiUrl}/auth/html-to-pdf-bill`, {
            responseType: 'blob',
        }).subscribe(blob => {
            const fileURL = URL.createObjectURL(blob);
            window.open(fileURL, '_blank');
        });
    }

    getBanks(): Observable<any> {
        return this.http.get(`${this.apiUrl}/get-banks`);
    }

    generateQrcode(req: QrcodeRequest): Observable<any> {
        return this.http.post(this.apiUrl + "/generate-qrcode", JSON.stringify(req),);
    }
}