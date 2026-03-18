import { NgClass, NgIf } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormatCurrencyPipe } from 'app/core/pipes/format-currency.pipe';

@Component({
  selector: 'app-product-card-mobile',
  imports: [FormatCurrencyPipe, NgClass,NgIf],
  templateUrl: './product-card-mobile.component.html',
  styleUrl: './product-card-mobile.component.css'
})
export class ProductCardMobileComponent {
  @Input() productName: any;
  @Input() productCode: any;
  @Input() productDvt: any;
  @Input() productPrice: any;
  @Input() item: any;
  @Input() productImage: string = "";
  @Input() tonKho:any;
  @Input() isTonKho:any=false;
  @Output() onClick: EventEmitter<any> = new EventEmitter<any>();;

  handleClick() {
    this.onClick.emit();
  }

  onImageError(event: any) {
    event.target.src = '/assets/images/mobile/product/1.png';
  }
}


