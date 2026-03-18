import { Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  constructor(private message: MessageService) {}

  showToast(summary: string, detail: string, severity: 'success' | 'info' | 'warn' | 'error') {
    this.message.add({ severity, summary, detail, life: 3000 });
  }
}
