// import { Injectable } from '@angular/core';
// import { Observable } from 'rxjs';
// import { HttpService } from 'app/core/services/api/http-method.service';
// import { environment } from 'src/environments/enviroment';

// export type TableStatus = 'empty' | 'serving' | 'reserved';

// export interface ApiTable {
//   id: number;
//   name: string;
//   status: TableStatus;
//   orderCode?: string;
// }

// @Injectable({ providedIn: 'root' })
// export class TableService {
//   private apiUrl = environment.apiUrl + '/v1/table';

//   constructor(private http: HttpService) {}

//   getTables(): Observable<any> {
//     return this.http.get(this.apiUrl + '/list');
//   }

//   getTableById(id: number): Observable<any> {
//     return this.http.get(`${this.apiUrl}/getbyid/${id}`);
//   }

//   openTable(tableId: number): Observable<any> {
//     return this.http.post(`${this.apiUrl}/open`, JSON.stringify({ tableId }));
//   }

//   updateStatus(tableId: number, status: TableStatus): Observable<any> {
//     return this.http.post(`${this.apiUrl}/update-status`, JSON.stringify({ tableId, status }));
//   }

//   createOrder(data: { tableId: number; invoiceId: number }): Observable<any> {
//     return this.http.post(`${this.apiUrl}/create-order`, JSON.stringify(data));
//   }
// }