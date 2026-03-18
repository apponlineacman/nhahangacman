import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from './http-method.service';
import { environment } from '../../../../environments/enviroment';
import { catchError } from 'rxjs/operators';
import { throwError, of, tap } from 'rxjs';
@Injectable({ providedIn: 'root' })
export class RoomService {
  private apiUrl = environment.apiUrl + '/v1/roomcategory';

  constructor(private http: HttpService) {}

  getRooms(groupCode = ''): Observable<any> {
    const body = JSON.stringify({
      PageNumber: 1,
      PageSize: 100,
      Keyword: '',
      Status: '',
      SortBy: '',
      SortDir: '',
      GroupCode: groupCode
    });
    return this.http.post(this.apiUrl + '/search', body);
  }
  private apiUrlOrder = environment.apiUrl + '/v1/orderbar';

getOpenOrders(): Observable<any> {
    const url = this.apiUrlOrder + '/searchbarbep';
  console.log('=== URL ===', url);
  const now = new Date();
  const body = JSON.stringify({
    PageNumber: 1,
    PageSize: 100,
    Keyword: '',
    Status: '',
    SortBy: '',
    SortDir: '',
    FromDate: '',
    ToDate: '',
    Year: String(now.getFullYear()),
    Month: '0',
    OrderStatus: '0',
    AccountId: '',
    CustomerId: 0,
    FilterByType: 'TEN_KH',
    IsProductAndCustomer: 'true'
  });
  return this.http.post(this.apiUrlOrder + '/searchbarbep', body).pipe(
    catchError((err: any) => {
      console.error('=== getOpenOrders ERROR ===', err?.status, err?.error);
      return throwError(() => err);
    })
  );
}
createOrder(body: any): Observable<any> {
  return this.http.post(environment.apiUrl + '/v1/orderbar/create', JSON.stringify(body));
}
}