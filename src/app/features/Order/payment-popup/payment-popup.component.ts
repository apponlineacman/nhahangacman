import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AmInputComponent } from '@hello_nam/ui-sdk';
export interface PaymentItem {
  name: string;
  qty: number;
  price: number;
  unitType?: string;
  note?: string;
}

export interface PaymentData {
  tableName: string;
  area?: string;
  orderCode?: string;
  customerName?: string;
  customerPhone?: string;   // ← THÊM
  openTime?: Date | string;
  items: PaymentItem[];
  subTotal: number;
  discountAmount?: number;
  taxReductionAmount?: number;
  totalAmount: number;
}

export interface PaymentResult {
  method: string;
  customerPaid: number;
  changeAmount: number;
  note: string;
  action: 'confirm' | 'print' | 'pdf';
}

@Component({
  selector: 'app-payment-popup',
  standalone: true,
  imports: [CommonModule, FormsModule, AmInputComponent],
  templateUrl: './payment-popup.component.html',
  styleUrls: ['./payment-popup.component.css']
})
export class PaymentPopupComponent implements OnChanges {

  @Input() isVisible = false;
  @Input() data: PaymentData | null = null;

  // Thông tin ngân hàng (cấu hình từ settings)
  @Input() bankName = '';
  @Input() bankAccount = '';
  @Input() bankHolder = '';

  @Output() onClose = new EventEmitter<void>();
  @Output() onPayment = new EventEmitter<PaymentResult>();

  // State
  selectedMethod: 'cash' | 'transfer' | 'card' = 'cash';
  customerPaid = 0;
  changeAmount = 0;
  payNote = '';
  isProcessing = false;

  paymentMethods = [
    { key: 'cash',     label: 'Tiền mặt',     icon: 'fa-solid fa-money-bill-wave' },
    { key: 'transfer', label: 'Chuyển khoản', icon: 'fa-solid fa-qrcode' },
    { key: 'card',     label: 'Thẻ',          icon: 'fa-solid fa-credit-card' },
  ];

  cashSuggestions: number[] = [];



  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isVisible']?.currentValue === true) {
      this.resetState();
    }
    if (changes['data']?.currentValue) {
      this.buildCashSuggestions();
      this.calcChange();
    }
  }

  private resetState(): void {
    this.selectedMethod = 'cash';
    this.customerPaid = 0;
    this.changeAmount = 0;
    this.payNote = '';
    this.isProcessing = false;
    this.buildCashSuggestions();
  }

  private buildCashSuggestions(): void {
    if (!this.data?.totalAmount) return;
    const total = this.data.totalAmount;

    // Tạo các gợi ý làm tròn lên
    const suggestions = new Set<number>();
    const units = [10000, 20000, 50000, 100000, 200000, 500000, 1000000];

    for (const unit of units) {
      const rounded = Math.ceil(total / unit) * unit;
      if (rounded <= total * 2) {
        suggestions.add(rounded);
      }
    }

    // Đảm bảo luôn có đúng tiền
    suggestions.add(total);

    this.cashSuggestions = Array.from(suggestions)
      .sort((a, b) => a - b)
      .slice(0, 6);
  }

  selectMethod(key: string): void {
    this.selectedMethod = key as any;
    if (key === 'cash') {
      this.calcChange();
    }
  }
onCashChange(value: string): void {
  this.customerPaid = parseInt(value) || 0;
  this.calcChange();
}
// Sửa lại setCash và setExactAmount
setCash(amount: number): void {
  this.customerPaid = amount;
  this.calcChange();
}

setExactAmount(): void {
  this.customerPaid = this.data?.totalAmount || 0;
  this.calcChange();
}

  calcChange(): void {
    const total = this.data?.totalAmount || 0;
    this.changeAmount = this.customerPaid - total;
  }

  onOverlayClick(event: MouseEvent): void {
    this.close();
  }

  close(): void {
    this.onClose.emit();
  }

  private buildResult(action: 'confirm' | 'print' | 'pdf'): PaymentResult {
    return {
      method: this.selectedMethod,
      customerPaid: this.customerPaid,
      changeAmount: this.changeAmount,
      note: this.payNote,
      action
    };
  }

  onConfirm(): void {
    if (this.isProcessing) return;
    this.isProcessing = true;

    // Simulate async
    setTimeout(() => {
      this.isProcessing = false;
      this.onPayment.emit(this.buildResult('confirm'));
    }, 800);
  }

  onPrint(): void {
    this.onPayment.emit(this.buildResult('print'));
  }

  onViewPDF(): void {
    this.onPayment.emit(this.buildResult('pdf'));
  }
  
}