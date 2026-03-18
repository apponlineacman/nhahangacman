import { Inject, Injectable, Injector } from '@angular/core';
import { ComponentStore } from '@ngrx/component-store';
import { tapResponse } from '@ngrx/operators';
import { Router } from '@angular/router';
import { switchMap, tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { AuthService } from '../services/api/auth.service';
import { LoginReq } from '../models/request/auth/login-request';
import { UserResponse } from '../models/response/user-profile-response';
import { SharedService } from '../services/shared.service';
import { getMst } from '@shared/utils/utils';
import { KeygaimStore } from './keygaim.store';
import { CreateOrderStore } from './create-order.store';
import { CustomerStore } from './customer.store';
import { IndexedDbService } from '../services/features/indexdb.service';
import { OrderStore } from './sale.store';
import { CusStorageManager } from '../services/storage.service';
import { ToastrService } from 'ngx-toastr';
import { MobileStorage } from '../services/storage/mobile.service';


export interface AuthState {
    tokenReceived: string;
    loggedIn: boolean;
    loading: boolean;
    loginMessage: any[];
    mst: any;
}

export interface AuthRequest {
    onLogin: () => void
    isLogin: boolean;
}

@Injectable({ providedIn: 'root' })
export class AuthStore extends ComponentStore<AuthState> {

    constructor(
        @Inject(Router) private router: Router,
        private authService: AuthService,
        private injector: Injector,
        private customerStore: CustomerStore,
        private sharedService: SharedService,
        private indexDb: IndexedDbService,
        private orderStore: OrderStore,
        private toast: ToastrService,
                protected mobileStorage: MobileStorage,
        
    ) {
        super(<AuthState>{
            loggedIn: authService.isHasToken(),
            tokenReceived: authService.getToken(),
            loading: false
        });
        this.initMst();
    }

    readonly tokenReceived$ = this.select((state) => state.tokenReceived);
    readonly userLoggedIn$ = this.select((state) => state.loggedIn);
    readonly loading$ = this.select((state) => state.loading);
    readonly loginMessage$ = this.select((state) => state.loginMessage);
    readonly mst$ = this.select((state) => state.mst);

    readonly authVm$ = this.select(
        this.loading$,
        (loading: any) => ({
            loading,
        })
    );
    readonly setMst = this.updater((state: any, mst: any) => {
        return { ...state, mst: mst };
    });

    readonly login = this.effect((params$: Observable<LoginReq>) => params$.pipe(
        tap(() => this.patchState({ loading: true })),
        switchMap(param => this.authService.login(param.req).pipe(
            tapResponse((response: UserResponse) => {

                if (response.Data.User_ID) {

                    if (response.Data.IsExpiredLicense) {
                        this.toast.error("Bạn đã hết hạn quyền truy cập dữ liệu!")
                        var req: AuthRequest = {
                            isLogin: false,
                            onLogin: () => {

                            }
                        }
                        this.logout(req);
                    } else {
                        this.authService.saveTokenUser(response.Data.Token.Token || "");
                        this.authService.saveCurrentMst(param.req.taxCode || "");
                        this.patchState({ mst: "" })
                        this.saveNgayHH(response.Data?.NGAY_HH, response.Data.SO_HD, response.Data.NGAY_BD);
                        const msg: any[] = [{ severity: 'success', detail: 'Đăng nhập thành công' }];
                        this.patchState({ tokenReceived: response.Data.Token.Token, loginMessage: msg, loading: false, loggedIn: true });

                        IndexedDbService.resetDB();
                        void this.router.navigate(['/dashboard']);
                    }
                }
            }, (error: any) => {
                const msg: any[] = [{ severity: 'error', detail: error?.error?.Message ?? 'Tên tài khoản hoặc mật khẩu không chính xác' }];
                this.patchState({ loading: false, loginMessage: msg, loggedIn: false });
                param.onSuccess(msg);
            })
        ))
    ));

    readonly setTimeout = this.effect((params$: Observable<string>) => params$.pipe(
        tap(() => this.patchState({ loading: true })),
        switchMap(param => this.authService.setTimeout(param).pipe(
            tapResponse((response: any) => {
                this.patchState({ loading: false })
            }, (error: any) => {

            })
        ))
    ));


    readonly logout = this.effect((trigger$: Observable<AuthRequest>) => trigger$.pipe(
        tap(() => {
            this.patchState({ loggedIn: false, tokenReceived: undefined, });
        }),
        switchMap(param => this.authService.logoutApi().pipe(
            tapResponse(async (response: any) => {
                if (response == "Thành công") {
                    this.authService.logout();
                    this.keyGaimStore.setStates({ key: 'isDefaultKhachLe', value: undefined })
                    this.createOrderStore.setProducts();
                    this.createOrderStore.setCustomerMobileExtra();
                    this.customerStore.setCurrentCustomer({ key: 'item', value: undefined });
                    this.authService.removePinCode();
                    CusStorageManager.removeFromSessionStorage("isUsedMTT");
                    CusStorageManager.removeFromSessionStorage("isQd");
                    // this.orderStore.setFieldStore({key: "orderListTemp", data: []})
                     await this.mobileStorage.remove("cod");
                   CusStorageManager.removeFromLocalStorage("cod");

                    if (param.isLogin) {
                        void param.onLogin();
                    } else {

                        void this.router.navigate(['/auth/login']);
                    }
                    this.patchState({ loading: false })

                }
            }, (error: any) => {
                // const msg: any[] = [{ severity: 'error', detail: error?.error?.Message ?? 'Tên tài khoản hoặc mật khẩu không chính xác' }];
                // this.patchState({ loading: false, loginMessage: msg, loggedIn: false });
                // param.onSuccess(msg);
                this.authService.logout();
                this.authService.removePinCode();
                void this.router.navigate(['/auth/login']);
            })
        ))
    ));

    private saveNgayHH(date: any, sohd: any, ngayky: any) {
        const maxDayToNotify = 10;
        function parseDateDMY(dateStr: any) {
            const [day, month, year] = dateStr.split("-").map(Number);
            return new Date(year, month - 1, day);
        }

        const targetDate: any = parseDateDMY(date);
        const currentDate: any = new Date();

        // Reset giờ để tránh lệch do time
        targetDate.setHours(0, 0, 0, 0);
        currentDate.setHours(0, 0, 0, 0);

        const diffTime = targetDate - currentDate;//mili giây chênh lệch trong 2 ngày
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays <= maxDayToNotify) {
            var banquyenData = {
                ngayHH: this.formattedDate(date),
                leftDate: diffDays,
                sohd: sohd == "null" || sohd == null ? "Chưa có hợp đồng" : sohd,
                ngayky: ngayky?.split(" ")[0]
            }
            CusStorageManager.saveToSessionStorage("banquyen", banquyenData);
        }
    }

    formattedDate(date: any) {
        return date.replace(/-/g, '/');
    }

    initMst() {
        const mst = getMst();
        this.patchState({ mst: mst });
    }
    get createOrderStore(): CreateOrderStore {
        return this.injector.get(CreateOrderStore);
    }
    get keyGaimStore(): KeygaimStore {
        return this.injector.get(KeygaimStore);
    }
    readonly setFieldStore = this.updater((state: any, { key, data }: { key: string, data: any }) => {
        return { ...state, [key]: data };
    });
}
