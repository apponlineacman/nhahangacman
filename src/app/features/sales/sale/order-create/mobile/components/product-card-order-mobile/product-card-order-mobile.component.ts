import { AsyncPipe, NgClass, NgIf } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { timeOutSlTon } from '@shared/utils/utils';
import { GetSLRequest } from 'app/core/models/request/sale/search-product-request';
import { FormatCurrencyPipe } from 'app/core/pipes/format-currency.pipe';
import { AuthService } from 'app/core/services/api/auth.service';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { ProductStore } from 'app/core/stores/product.store';
import { InputNumberModule } from 'primeng/inputnumber';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-product-card-order-mobile',
  imports: [InputNumberModule, FormsModule, ReactiveFormsModule, NgIf, AsyncPipe, NgClass, FormatCurrencyPipe, ConfirmModalComponent],
  templateUrl: './product-card-order-mobile.component.html',
  styleUrl: './product-card-order-mobile.component.css'
})
export class ProductCardOrderMobileComponent implements OnInit {
  @ViewChild('confirmModal') confirmModal!: ConfirmModalComponent;
  @Input() item: any;
  dataVm$: Observable<any>;
  dataKeyGaimVm$: Observable<any>;
  @Output() onClick: EventEmitter<any> = new EventEmitter<any>();
  @Output() onSave: EventEmitter<any> = new EventEmitter<any>();
  currentProduct: any;
  content: any;
  zero: any = 0;
  timeout: any;
  currentInput: any;

  constructor(private authService: AuthService, private keygaimStore: KeygaimStore, private createOrderStore: CreateOrderStore, private keyGaimStore: KeygaimStore, private productStore: ProductStore) {
    this.dataVm$ = this.createOrderStore.dataCreateOrderVm$;
    this.dataKeyGaimVm$ = this.keyGaimStore.dataKeygaimVm$;

    // this.keygaimStore.getConfigFormat5111("FormatNumber5111");
    // this.keygaimStore.getConfigDvtQd("DVT_QUYDOI");
    // this.keygaimStore.getConfigTonKho("SHOP_TONKHO");

  }

  ngOnInit(): void {
  }

  onQuantityChange(event: any, product: any) {
    //thực hiện change storage nhé
    let request = {
      product: product,
      quantity: event
    }

    if (event > 10000000000) {
      let currentInput = $(`#${product?.ID} .p-inputtext`);
      currentInput.val(0);
      product.quantity = 0;
      return;
    }

    this.createOrderStore.changeQuantity(request);
    this.createOrderStore.setTt({ product: product, value: (event * product.DON_GIA) });
    let req = {
      product: product,
      TIEN_GGIA: Math.round(event * product.DON_GIA * product.TILE_GGIA / 100),
      TILE_GGIA: product.TILE_GGIA
    }
    //THực hiện update lại tiền giảm giá
    this.createOrderStore.changeSalePrice(req);
  }


  handleClick() {
    this.onClick.emit()
  }

  showPopup(item: any) {
    this.currentProduct = item;
    this.content = "Bạn có chắc chắn xóa hàng hóa này không?"
    this.confirmModal.open();
  }

  onSubmit() {
    this.createOrderStore.deleteProduct(this.currentProduct);
    this.createOrderStore.getCurrentCart();
    this.currentProduct = null;
    this.confirmModal.closeModal();
  }

  onImageError(event: any) {
    event.target.src = '/assets/images/mobile/product/1.png';
  }

  onFocus($event: any, item: any) {
    this.currentInput = $event;
    // this.onChangeQuantityTonKho($event, item, item?.DVT_QUYDOI == "True" ? "qd" : "normal")
  }

  onChangeQuantityTonKho($event: any, item: any, type: any) {
    var currentGroup = '';
    if (item?.NHOM != null && item?.NHOM != undefined && !item?.MA_VT.includes(item?.NHOM)) {
      currentGroup = item?.NHOM + item?.MA_VT
    } else {
      currentGroup = item?.MA_VT;
    }

    let req: GetSLRequest = {
      product: item,
      maVt: currentGroup,
      sl: $event,
      isqd: false,
      currentQuantity: this.currentInput,
      error(): void { },
      success(): void { }
    }
    if (type == "qd") {

      req.error = (tonKho: any) => {

        this.createOrderStore.getCartsList();
        this.createOrderStore.getCurrentCart();
        this.createOrderStore.setTonKho({ product: item, value: String(tonKho).toString() });
      };
      req.isqd = true;
      req.success = (tonKho: any) => {

        this.createOrderStore.setTonKho({ product: item, value: String(tonKho).toString() });
        this.onChangeQuantityQD($event, item);
        this.onSave.emit();
      };

      clearTimeout(this.timeout);
      this.timeout = setTimeout(() => {

        this.productStore.getSLTonKhoProduct(req);
      }, timeOutSlTon);

    } else if (type == "normal") {

      req.error = (tonKho: any) => {

        this.createOrderStore.getCartsList();
        this.createOrderStore.getCurrentCart();
        this.createOrderStore.setTonKho({ product: item, value: String(tonKho).toString() });
      };

      req.success = (tonKho: any) => {

        this.createOrderStore.setTonKho({ product: item, value: String(tonKho).toString() });
        this.onQuantityChange($event, item);
        this.onSave.emit();

      };
      clearTimeout(this.timeout);
      this.timeout = setTimeout(() => {
        this.productStore.getSLTonKhoProduct(req);
      }, timeOutSlTon);
    }

  }

  onChangeQuantityQD(event: any, product: any) {
    // lưu lại số lượng qd, sl gốc(dựa trên phép tính)
    var slgoc = product?.PHEP_TINH == "*" ? event / (product?.TILE_QUYDOI) : event * (product?.TILE_QUYDOI);

    this.onQuantityChangeQD(slgoc, product, event);
    this.createOrderStore.changeItemsQd({ key: 'SO_LUONG_QD', value: event, product: product });
  }

  onQuantityChangeQD(event: any, product: any, currentQuantity: any) {
    //thực hiện change storage nhé
    let request = {
      product: product,
      quantity: event
    }

    if (event > 10000000000) {
      let currentInput = $(`#${product?.ID} .p-inputtext`);
      currentInput.val(0);
      product.quantity = 0;
      return;
    }

    this.createOrderStore.changeQuantity(request);
    this.createOrderStore.setTt({ product: product, value: (currentQuantity * product.DON_GIA) });
    let req = {
      product: product,
      TIEN_GGIA: Math.round(currentQuantity * product.DON_GIA * product.TILE_GGIA / 100),
      TILE_GGIA: product.TILE_GGIA
    }
    //THực hiện update lại tiền giảm giá
    this.createOrderStore.changeSalePrice(req);
  }
}
