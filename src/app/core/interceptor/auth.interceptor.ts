// import { Injectable } from '@angular/core';
// import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
// import { Observable, throwError } from 'rxjs';
// import { catchError } from 'rxjs/operators';
// import { Router } from '@angular/router';
// import { AuthService } from '../services/api/auth.service';

// @Injectable()
// export class authInterceptor implements HttpInterceptor {
//   constructor(private authService: AuthService, private router: Router) {}

//   intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
//     const token = this.authService.getToken();
//     let authReq = req;
//     if (token) {
//       authReq = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
//     }
//     return next.handle(authReq).pipe(
//       catchError((err: HttpErrorResponse) => {
//         if (err.status === 401) {
//           // logout + redirect
//           this.authService.logout();
//           this.router.navigate(['/auth/login']);
//         }
//         return throwError(() => err);
//       })
//     );
//   }
// }
