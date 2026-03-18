import { Injectable } from "@angular/core";

@Injectable({
    providedIn: 'root' // Ensures it is provided at the root level
})
export class CusStorageManager {
    constructor() {

    }
    static removeFromSessionStorage(key: string): void {
        if (sessionStorage.getItem(key)) {
            sessionStorage.removeItem(key);
        }
    }
    static getFromSessionStorage(key: string) {
        const data = sessionStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    }

    static saveToSessionStorage(key: string, data: any) {
        sessionStorage.setItem(key, JSON.stringify(data));
    }

    static getFromLocalStorage(key: string) {
        return localStorage.getItem(key);
    }

    static removeFromLocalStorage(key: string) {
        return localStorage.removeItem(key);
    }

    static saveToLocalStorage(key: string, value: any) {
        localStorage.setItem(key, JSON.stringify(value));
    }
    static clearAllSessionStorage() {
        sessionStorage.clear();
    }
}