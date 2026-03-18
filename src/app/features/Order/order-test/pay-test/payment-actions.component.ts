  import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
  import { CommonModule } from '@angular/common';
  import { AmButtonComponent } from '@hello_nam/ui-sdk';
  import { CreateOrderStore } from 'app/core/stores/create-order.store';
  import { ToastrService } from 'ngx-toastr';
  import { firstValueFrom } from 'rxjs';
  import { OrderStore } from 'app/core/stores/sale.store';
  import { SignalRService } from 'app/core/services/features/bill/bill.service';
  @Component({
    selector: 'app-payment-actions',
    standalone: true,
    imports: [CommonModule, AmButtonComponent],
    styleUrls: ['./payment-actions.component.css'],
    template: `
      <div class="flex w-full gap-1">
    <app-am-button
      serverity="help"
      label="Xem PDF"
      [disabled]="disabled"
      (onClick)="handlePdf()"
      size="small"
      class="flex-1"
      classNames="w-full">
    </app-am-button>

    <app-am-button
      label="Lưu tạm"
      [disabled]="disabled"
      (onClick)="handleSave()"
      size="small"
      class="flex-1"
      classNames="w-full">
    </app-am-button>

    <app-am-button
      serverity="info"
      label="In"
      [disabled]="disabled"
      (onClick)="handlePrint()"
      size="small"
      class="flex-1"
      classNames="w-full">
    </app-am-button>

    <app-am-button
      serverity="primary"
      [label]="payLabel"
      [disabled]="disabled"
      (onClick)="onPayClick()"
      size="small"
      class="flex-1"
      classNames="w-full">
    </app-am-button>

    <app-am-button
      serverity="primary"
      [label]="payPrintLabel"
      [disabled]="disabled"
      (onClick)="onPayPrintClick()"
      size="small"
      class="flex-1"
      classNames="w-full">
    </app-am-button>
  </div>
    `
  })
  export class PaymentActionsComponent implements OnInit {
    @Input() disabled: boolean = false;
    @Input() totalPaid: number = 0;
    @Input() payLabel: string = 'Thanh toán';
    @Input() payPrintLabel: string = 'Thanh toán & In';

    @Output() pay = new EventEmitter<void>();
    @Output() payPrint = new EventEmitter<void>();
    @Output() pdfReady = new EventEmitter<string>();  // ← Thêm event này
  @Output() printReady = new EventEmitter<string>();

    constructor(
      private createOrderStore: CreateOrderStore,
      private toastr: ToastrService,
      private orderStore: OrderStore,
      private signalService: SignalRService,
    ) {

        

    }

    ngOnInit() {
      // Không cần khởi tạo gì
    }

    async handlePdf() {
      const currentCart = await firstValueFrom(this.createOrderStore.getCurrentCart$);

      if (!currentCart?.items?.length) {
        this.toastr.error('Chưa có món trong đơn');
        return;
      }

      if (!currentCart?.customer?.ID) {
        this.toastr.error('Chưa chọn khách hàng');
        return;
      }

      if (!currentCart?.soHd) {
        this.createOrderStore.updateCartField({ key: 'shop_id', value: '' });
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      const req = {
        req: { isPrint: false, totalPaid: this.totalPaid },
        isPdf: true,
        isBill: false,
        type: 'Print',
        isSaveTemp: false,
      onSuccess: (messages: any) => {
      const hasError = messages.some((m: any) => m.severity === 'error');
      if (!hasError) {
          const shopId = messages[0]?.shopId ?? '';
          this.pdfReady.emit(shopId);
      } else {
          this.toastr.error(messages[0]?.detail);
      }
  }
      };

      this.createOrderStore.saveTempOrder(req);
    }

async handleSave() {
  const currentCart = await firstValueFrom(this.createOrderStore.getCurrentCart$);

  if (!currentCart?.items?.length) {
    this.toastr.error('Chưa có món trong đơn');
    return;
  }

  // ✅ Bắt buộc phải có khách hàng
  if (!currentCart?.customer?.ID) {
    this.toastr.error('Vui lòng chọn khách hàng trước khi lưu tạm');
    return;
  }

  if (!currentCart?.soHd) {
    this.createOrderStore.updateCartField({ key: 'shop_id', value: '' });
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  const req = {
    req: { isPrint: false, totalPaid: this.totalPaid },
    isPdf: false,
    isBill: false,
    type: 'Print',
    isSaveTemp: true,
    onSuccess: (messages: any) => {
      const hasError = Array.isArray(messages) &&
        messages.some((m: any) => m.severity === 'error');
      if (!hasError) {
        this.toastr.success('Lưu tạm thành công');
      } else {
        this.toastr.error(messages[0]?.detail ?? 'Lỗi lưu tạm');
      }
    }
  };

  this.createOrderStore.saveTempOrder(req);
}

  // THAY TOÀN BỘ handlePrint() bằng này ✅
  async handlePrint() {
    const currentCart = await firstValueFrom(this.createOrderStore.getCurrentCart$);

    if (!currentCart?.items?.length) {
      this.toastr.warning('Vui lòng thêm món trước khi in');
      return;
    }

    if (!currentCart?.customer?.ID) {
      this.toastr.error('Chưa chọn khách hàng');
      return;
    }

    if (!currentCart?.soHd) {
      this.createOrderStore.updateCartField({ key: 'shop_id', value: '' });
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    // Dùng isPdf: true — GIỐNG HỆT handlePdf đang hoạt động
    const req = {
      req: { isPrint: false, totalPaid: this.totalPaid },
      isPdf: false,
      isBill: true,
      type: 'Print',   // ← đổi từ 'Demo' thành 'Print'
      isSaveTemp: false,
      onSuccess: (messages: any) => {
      const hasError = Array.isArray(messages) &&
          messages.some((msg: any) => msg.severity === 'error');

      if (!hasError) {
          const shopId = messages[0]?.shopId ?? ''; // ← lấy shopId
          this.printReady.emit(shopId);              // ← emit kèm shopId
          this.toastr.success('Đang chuẩn bị in...');
      } else {
          this.toastr.error(messages[0]?.detail ?? 'Lỗi tạo bản in');
      }
  }
    };

    this.createOrderStore.saveTempOrder(req);
  }



    // ← Xử lý khi click nút Thanh toán
    onPayClick() {
      this.pay.emit();
    }

    // ← Xử lý khi click nút Thanh toán & In
    onPayPrintClick() {
      this.payPrint.emit();
    }
  }