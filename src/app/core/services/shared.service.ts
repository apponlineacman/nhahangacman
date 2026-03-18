import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

export interface ToastMessage {
  severity: 'success' | 'info' | 'warn' | 'error';
  summary: string;
  detail: string;
  life?: number;
}

@Injectable({ providedIn: 'root' })
export class SharedService {
   private showLoginToastSubject = new BehaviorSubject<boolean>(false);
  showLoginToast$ = this.showLoginToastSubject.asObservable();

  triggerLoginToast() {
    this.showLoginToastSubject.next(true);
  }

  resetLoginToast() {
    this.showLoginToastSubject.next(false);
  }
}
