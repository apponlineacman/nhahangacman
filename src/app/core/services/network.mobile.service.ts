import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class NetworkMobileService {

  private online$ = new BehaviorSubject<boolean>(true);

  constructor() {
    // this.init();

  }

  private async init() {
    // Lấy trạng thái ban đầu

    // Lắng nghe thay đổi
    // Network.addListener('networkStatusChange', status => {;
    //   this.online$.next(status.connected);
    // });
  }

  isOnline(): boolean {
    return this.online$.value;
  }

  isOffline(): boolean {
    return !this.online$.value;
  }

  onlineChanges() {
    return this.online$.asObservable();
  }
}
