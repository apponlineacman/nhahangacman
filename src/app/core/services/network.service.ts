import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";

@Injectable({ providedIn: 'root' })
export class NetworkService {
  private offline$ = new BehaviorSubject<boolean>(!navigator.onLine);

  constructor() {
    window.addEventListener('offline', () => this.offline$.next(true));
    window.addEventListener('online', () => this.offline$.next(false));
  }

  isOffline() {
    return this.offline$.value;
  }

  offlineChanges() {
    return this.offline$.asObservable();
  }
}
