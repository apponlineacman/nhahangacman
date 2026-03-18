import { AsyncPipe, NgIf } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { AmDialogComponent } from '@hello_nam/ui-sdk';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-confirm-modal',
  imports: [
    AmDialogComponent,
    AmButtonComponent,
    NgIf,
    AsyncPipe

  ],
  templateUrl: './confirm-modal.component.html',
  styleUrl: './confirm-modal.component.css'
})
export class ConfirmModalComponent implements OnInit {
  @Input() headerTitle: string = "Xóa dữ liệu";
  @Input() content: string = "";
  @Input() dialogStyle: any;
  @Input() position: 'center' | 'top' | 'bottom' | 'left' = 'center';
  @Output() onSubmit = new EventEmitter<boolean>();
  @Output() onShowPop = new EventEmitter<void>();

  dataVm$:Observable<any>;
  isVisible: boolean = false;
  dialogStyleDefault: any = {
    width: '34rem',
  }

  constructor(private createOrderStore:CreateOrderStore) {
    this.dataVm$ = this.createOrderStore.dataSearchVm$;
  }
  ngOnInit(): void {
    this.dialogStyle = {
      ...this.dialogStyleDefault,
      ...(this.dialogStyle || {})
    };

  }

  submit() {
    this.onSubmit.emit();
  }

  onShow() {
    this.onShowPop.emit();
  }

  closeModal(event?: any) {
    this.isVisible = false;
  }

  open() {
    this.isVisible = true;
  }

  isHtml(content: string): boolean {
    return /<\/?[a-z][\s\S]*>/i.test(content);
  }

  onEnter() {    
    this.submit();
  }
}
