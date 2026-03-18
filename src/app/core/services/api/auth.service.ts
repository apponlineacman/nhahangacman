import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { catchError, filter, firstValueFrom, Observable, of, timeout } from 'rxjs';
import { jwtDecode } from "jwt-decode";
import { LoginRequest } from '../../models/request/auth/login-request';
import { environment } from '../../../../environments/enviroment';
import { RouteApiMap } from 'app/core/guards/authorize.guard';
import { HttpService } from './http-method.service';
import { AuthStore } from 'app/core/stores/auth.store';
import { ToastrService } from 'ngx-toastr';
import { error } from 'jquery';
import { NetworkService } from '../network.service';
import { NetworkMobileService } from '../network.mobile.service';
import { Capacitor } from '@capacitor/core';

@Injectable({
    providedIn: 'root'
}) export class AuthService {

    private isLoginErrorShown = false;
    private apiUrl = environment.apiUrl + '/auth';

    constructor(private networkService: NetworkService, private http: HttpClient, private injector: Injector, private toast: ToastrService) {
        this.checkSession();
    }

    login(request: LoginRequest): Observable<any> {
        const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
        const body = JSON.stringify(request);
        return this.http.post(this.apiUrl + "/login", body, { headers });
    }

    isLogin(userId: string, mst: string | null, username: string | null): Observable<any> {
        // const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
        return this.httpService.get(`${this.apiUrl}/is-login/${userId}/${mst}/${username}/2`);
    }

    setTimeout(route: string): Observable<any> {
        return this.httpService.get(`${this.apiUrl}/set-time-out/${route}`);
    }

    logoutApi(): Observable<any> {
        return this.httpService.post(this.apiUrl + "/logout", null);
    }

    isHasToken() {
        return this.getToken() !== null;
    }

    saveTokenUser(token: string): void {
        if (typeof window !== 'undefined') {
            localStorage.setItem(`authToken`, token);
        }
    }
    saveCurrentMst(mst: string): void {
        if (typeof window !== 'undefined') {
            localStorage.setItem('mst', mst);
        }
    }
    getToken(): string | null {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('authToken');
        }
        return null;
    }

    removeToken(): void {
        if (localStorage.getItem(`authToken`)) {
            localStorage.removeItem(`authToken`);
        }
    }

    async checkLogin(userId: string, mst: string | null, username: string | null) {
        try {
            if (this.networkService.isOffline()) {
                return false;
            }
            // const response = await firstValueFrom(this.isLogin(userId, mst, username));
            const response = await firstValueFrom(
                this.isLogin(userId, mst, username).pipe(
                    timeout(3000),
                    catchError(err => {
                        this.toast.error(err?.error?.Message??'Lỗi hệ thống');
                        return of(null);
                    })
                )
            );

            if (response == null) {
                return false;
            }
            return !!response?.Data;

        } catch (e: any) {
            if (!this.isLoginErrorShown) {
                this.isLoginErrorShown = true;
                this.toast.error(e?.error?.Message || '');
                if (this.networkService.isOffline()) {
                    return false;
                }
                setTimeout(() => {
                    this.isLoginErrorShown = false;
                }, 3000);
            }
            // if (Capacitor.isNativePlatform()) {
            //     this.netWorkMobileService.onlineChanges()
            //         .pipe(filter(online => !online))
            //         .subscribe(() => {
            //             this.toast.error('Mất kết nối Internet');
            //         });
            //     if (this.netWorkMobileService.isOffline()) {
            //         return false;
            //     }
            // }
            return false;
        }
    }

    private checkSession() {
        this.networkService.offlineChanges()
            .pipe(filter((x: any) => x))
            .subscribe(() => {
                this.toast.error('Mất kết nối Internet');
            });
    }

    get httpService(): HttpService {
        return this.injector.get(HttpService);
    }
    get authStore(): AuthStore {
        return this.injector.get(AuthStore);
    }
    async isCheckIsLogin() {
        var userId = this.getUserIdFromToken();
        var mst = this.getMstFromToken();
        var username = this.getUsernameFromToken();
        if (userId == null || userId == undefined) {
            return false;
        }
        return await this.checkLogin(userId, mst, username);
    }

    getRoleFromToken(): string | null {
        const token = this.getToken();
        if (token) {
            if (this.isTokenExpired(token)) {
                this.logout();
                return null;
            }

            const decodedToken: any = jwtDecode(token);
            return decodedToken.role;
        }
        return null;
    }

    getExpireDateFromToken(): string | null {
        const token = this.getToken();
        if (token) {
            if (this.isTokenExpired(token)) {
                this.logout();
                return null;
            }

            const decodedToken: any = jwtDecode(token);
            return decodedToken.expiredDate;
        }
        return null;
    }

    getMstFromToken(): string | null {
        const token = this.getToken();
        if (token) {
            if (this.isTokenExpired(token)) {
                this.logout();
                return null;
            }

            const decodedToken: any = jwtDecode(token);
            return decodedToken.mst;
        }
        return null;

    }
    getTenDataFromToken(): string | null {
        const token = this.getToken();
        if (token) {
            if (this.isTokenExpired(token)) {
                this.logout();
                return null;
            }

            const decodedToken: any = jwtDecode(token);
            return decodedToken.tenData;
        }
        return null;

    }
    getUsernameFromToken(): string | null {
        const token = this.getToken();
        if (token) {
            if (this.isTokenExpired(token)) {
                this.logout();
                return null;
            }

            const decodedToken: any = jwtDecode(token);
            return decodedToken.username;
        }
        return null;

    }

    getFullNameFromToken(): string | null {
        const token = this.getToken();
        if (token) {
            if (this.isTokenExpired(token)) {
                this.logout();
                return null;
            }

            const decodedToken: any = jwtDecode(token);
            return decodedToken.fullName;
        }
        return null;

    }

    getPermissionsFromToken(): any {
        const token = this.getToken();
        if (token) {
            if (this.isTokenExpired(token)) {
                this.logout();
                return null;
            }

            const decodedToken: any = jwtDecode(token);

            return decodedToken.permissions;
        }
        return null;
    }

    getIdUserFromToken(): any {
        const token = this.getToken();
        if (token) {
            if (this.isTokenExpired(token)) {
                this.logout();
                return null;
            }

            const decodedToken: any = jwtDecode(token);

            return decodedToken.idUser;
        }
        return null;
    }

    getUserIdFromToken(): string | null {
        const token = this.getToken();
        if (token) {
            if (this.isTokenExpired(token)) {
                this.logout();
                return null;
            }

            const decodedToken: any = jwtDecode(token);
            return decodedToken.userId;
        }
        return null;

    }

    hasPermissions(permissionList: any) {
        var count = 0;
        for (let i = 0; i < permissionList.length; i++) {
            const route = permissionList[i];
            if (this.hasPermission(route)) {
                count++;
            }
        }

        return count > 0;
    }
    hasPermission(currentUrl: any) {

        const currentRoute = currentUrl;
        const apiRoute = this.findApiByRoute(currentRoute);

        const role = this.getRoleFromToken();
        const permissions = this.getPermissionsFromToken();


        const routesList = permissions.split(",");



        if (role == "1") {
            return true;
        }

        if (permissions == null) {
            return false;
        }

        if (!apiRoute) return false;

        if (routesList.includes(apiRoute)) {
            return true;
        }

        return false;
    }

    checkPermissions(routes: any) {
        return Object.entries(routes).reduce((acc, [key, route]) => {
            acc[key] = this.hasPermission(route);
            return acc;
        }, {} as any);
    }

    isTokenExpired(token: string): boolean {
        const decodedToken: any = jwtDecode(token);
        const currentTime = Math.floor(Date.now() / 1000);

        return decodedToken.exp < currentTime;
    }

    isAdmin(): boolean {
        const role = this.getRoleFromToken();
        return role === 'Admin';
    }

    isUser(): boolean {
        const role = this.getRoleFromToken();
        return role === 'User';
    }

    logout(): void {
        if (typeof window !== 'undefined') {
            localStorage.removeItem('authToken');
        }
    }

    removePinCode(): void {
        if (typeof window !== 'undefined') {
            localStorage.removeItem('cod');
        }
    }


    findApiByRoute(currentRoute: string): string | undefined {
        for (const [key, api] of Object.entries(RouteApiMap)) {
            // Biến pattern :id thành [^/]+ (bắt mọi giá trị không có '/')
            // Đồng thời chấp nhận cả trường hợp có hoặc không có phần id phía sau
            const regex = new RegExp(
                '^' + key.replace(/:\w+/g, '[^/]+') + '/?$'
            );
            if (regex.test(currentRoute)) {
                return api;
            }
        }
        return undefined;
    }
    getBarIdFromToken(): string {
    const idUser = this.getIdUserFromToken(); // "1_32"
    return idUser?.split('_')[0] ?? '';       // → "1"
}

}