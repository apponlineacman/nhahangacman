import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import NProgress from 'nprogress';

@Injectable({
    providedIn: 'root'
})
export class LoadingService {
    private loadingSubject = new BehaviorSubject<boolean>(false);
    loading$ = this.loadingSubject.asObservable();

    show() {
        // this.loadingSubject.next(true);
        NProgress.start();
    }

    hide() {
        // this.loadingSubject.next(false);
        NProgress.done();
    }
} 