import { Injectable, OnDestroy, OnInit } from '@angular/core';
import { interval, Subject, fromEvent, of, EMPTY, Observable, from } from 'rxjs';
import { switchMap, takeUntil, catchError, filter, exhaustMap } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from './api/auth.service';
import { AuthStore } from '../stores/auth.store';
import { timeToInterval } from '@shared/utils/utils';
import { ToastrService } from 'ngx-toastr';
import { NetworkService } from './network.service';
import { Capacitor } from '@capacitor/core';
import { NetworkMobileService } from './network.mobile.service';

@Injectable({ providedIn: 'root' })
export class SessionCheckService implements OnDestroy {
    private destroy$ = new Subject<void>();

    // ping mỗi 3 phút. Bạn có thể chỉnh thấp hơn (ví dụ 60s) nhưng cẩn thận server load.
    //nếu server đặt hoạt động trong 15 phút thì 
    private POLL_INTERVAL = timeToInterval;

    constructor(
        private http: HttpClient,
        private authService: AuthService,
        private router: Router,
        private authStore: AuthStore,
        private toast: ToastrService,
        private netWorkService: NetworkService,
        private netWorkMobileService: NetworkMobileService
    ) {
        this.init();
    }

    init() {
        // // Tắt polling khi tab không active để tiết kiệm (optional)
        // const visibility$ = fromEvent(document, 'visibilitychange');

        // // Start interval but only when document.visible
        // interval(this.POLL_INTERVAL)
        //     .pipe(
        //         takeUntil(this.destroy$),
        //         // mỗi lần interval, kiểm tra tab có visible không
        //         // (nếu invisible thì skip bằng filter)
        //         filter(() => document.visibilityState === 'visible' && !this.isLoginPage()),
        //         switchMap(async (e) => {
        //             await this.checkSession()
        //         }),
        //         catchError(err => {
        //             // trong trường hợp unexpected error, logout an toàn
        //             // this.handleInvalid();
        //             return of(null);
        //         })
        //     )
        //     .subscribe();
        interval(this.POLL_INTERVAL)
            .pipe(
                takeUntil(this.destroy$),
                filter(() =>
                    document.visibilityState === 'visible' &&
                    !this.isLoginPage()
                ),

                exhaustMap(() => from(this.checkSession())),

                catchError(err => {
                    // lỗi ngoài dự kiến → dừng polling hoặc logout
                    // this.handleInvalid();                    
                    return EMPTY;
                })
            )
            .subscribe();
    }

    async checkSession() {
        var checkLogin = await this.authService.isCheckIsLogin();
        if (!checkLogin) {
            if (this.netWorkService.isOffline()) {
                this.handleInvalid(false);
            } else if (Capacitor.isNativePlatform()) {
                if (this.netWorkMobileService.isOffline()) {
                    return false;
                }
            }
            else {
                this.handleInvalid();
            }
        }
        //switch map cần observble and promise nên this fn phải chuển về observble á
        return of(checkLogin);
    }

    //to test 
    // async checkSession() {

    //     return of(true);
    // }

    private handleInvalid(isDeleteToken: boolean = true) {
        if (isDeleteToken) {
            this.authService.logout();
        }
        return this.router.navigate(['/auth/login']);
    }

    private isLoginPage(): boolean {
        return this.router.url.includes('/auth/login');
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
