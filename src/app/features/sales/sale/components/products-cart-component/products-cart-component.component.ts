import { ChangeDetectorRef, Component, DestroyRef, ElementRef, inject, Input, OnInit, ViewChild, ViewContainerRef } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';
import { AsyncPipe, CurrencyPipe, NgClass, NgFor, NgIf } from '@angular/common';
import { TableModule } from 'primeng/table';
import { InputNumberModule } from 'primeng/inputnumber';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { CreateOrderStore } from '../../../../../core/stores/create-order.store';
import { PopoverModule } from 'primeng/popover';
import { ButtonModule } from 'primeng/button';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { PopUpComponent } from '../popup-component/popup-component.component';
import { AmTextareaComponent } from '@hello_nam/ui-sdk';
import { AmSelectComponent } from '@hello_nam/ui-sdk';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { TooltipModule } from 'primeng/tooltip';
import { ProductStore } from 'app/core/stores/product.store';
import { GetSLRequest } from 'app/core/models/request/sale/search-product-request';
import { FormatCurrencyPipe } from 'app/core/pipes/format-currency.pipe';
import { NotificationService } from 'app/core/services/notification.service';
import { RegularPaymentComponentComponent } from '../regular-payment-component/regular-payment-component.component';
import { MessageService } from 'primeng/api';
import { ToastrService } from 'ngx-toastr';
import { SignalRService } from 'app/core/services/features/bill/bill.service';
import { OrderStore } from 'app/core/stores/sale.store';
import { BillService } from 'app/core/services/api/bill.service';
import { AuthService } from 'app/core/services/api/auth.service';
import { MobileStorage } from 'app/core/services/storage/mobile.service';
import { FormatVNNumberPipe } from 'app/core/pipes/format-number.pipe';
declare var $: any;
@Component({
  selector: 'app-products-cart-component',
  imports: [
    NgIf,
    TooltipModule,
    AsyncPipe,
    TableModule,
    InputNumberModule,
    FormsModule,
    ReactiveFormsModule,
    InputTextModule,
    CurrencyPipe,
    PopoverModule,
    ButtonModule,
    OverlayPanelModule,
    AmInputComponent,
    NgFor,
    NgClass,
    PopUpComponent,
    AmTextareaComponent,
    FormatCurrencyPipe,
    AmSelectComponent,
    ConfirmModalComponent
  ],
  templateUrl: './products-cart-component.component.html',
  styleUrl: './products-cart-component.component.css'
})
export class ProductsCartComponentComponent implements OnInit {
  @ViewChild('confirmModal') confirmModal!: ConfirmModalComponent;
  zero: number = 0;
  @Input() saleScreenMode: any;
  quantity: number = 1;
  currentFeature: string = "";
  private destroy = inject(DestroyRef);
  dataVm$: Observable<any>;
  dataKeyGaimVm$: Observable<any>;
  content: any = "";
  currentProduct: any;
  timeout: any;

  currentCart: any;
  featureList: any = [
    { id: 1, name: '1- Hàng hóa dịch vụ', value: 1 },
    { id: 2, name: '2- Khuyến mãi', value: 2 },
    { id: 3, name: '3- Chiết khấu thương mại', value: 3 },
    { id: 4, name: '4- Ghi chú diễn giải', value: 4 },
    { id: 5, name: '6- Ghi chú (gõ tiền)', value: 6 },
  ]
  selectedTinhChat: any = this.featureList[1];

  selectedFeature: any = null;
  isEditingFeature = false;
  thueSuatDn: any = [
    { id: 1, name: '0%', value: '0%' },
    { id: 2, name: '5%', value: '5%' },
    { id: 3, name: '8%', value: '8%' },
    { id: 4, name: '10%', value: '10%' },
    { id: 5, name: 'KCT', value: 'KCT' },
    { id: 5, name: 'KKKNT', value: 'KKKNT' },
  ]
  isDisabledInput: boolean = false;
  currentInput: any;
  private quantityCurrents = new Map<string, any>();

  constructor(
    private createOrderStore: CreateOrderStore,
    private keygaimStore: KeygaimStore,
    private cdr: ChangeDetectorRef,
    private productStore: ProductStore,
    private el: ElementRef,
    private view: ViewContainerRef,
    private notify: NotificationService
  ) {
    this.dataVm$ = this.createOrderStore.dataCreateOrderVm$;
    this.dataKeyGaimVm$ = this.keygaimStore.dataKeygaimVm$;

  }

  ngOnInit(): void {
    this.keygaimStore.getConfigFormat5111("FormatNumber5111");
    this.keygaimStore.getConfigDvtQd("DVT_QUYDOI");
    this.keygaimStore.getConfigTonKho("SHOP_TONKHO");
    this.keygaimStore.getConfigPhienBan("PHIENBAN");
    
  }


  deleteProduct(product: any) {
    this.createOrderStore.deleteProduct(product);
    this.createOrderStore.getCurrentCart();
  }

  onChangeTotalQD($event: any, item: any) {
    const currentQuantity = item?.SO_LUONG_QD;
    if (currentQuantity == 0) {
      return;
    }
    let price = $event / currentQuantity;

    this.onChangePriceQD(price, item, false);

    let req = {
      product: item,
      TIEN_GGIA: Math.round($event * item.TILE_GGIA / 100),
      TILE_GGIA: item.TILE_GGIA
    }

    //THực hiện update lại tiền giảm giá
    this.createOrderStore.changeSalePrice(req);
  }

  onChangeDvtQd($event: any, item: any, dmdvtinhs: any) {
    //cập nhật all tileqd, phep tinh, dvtqd, ten dvt quidoi
    //restart slgoc , slquy doi
    var currentSelectedDvt = null;
    for (let i = 0; i < dmdvtinhs.length; i++) {
      const element = dmdvtinhs[i];
      if (element?.TEN_QUYDOI == $event) {
        currentSelectedDvt = element;
        break;
      }
    }
    this.createOrderStore.changeItemsQd({ key: 'TEN_DV_TINH_QD', value: currentSelectedDvt?.TEN_QUYDOI, product: item });
    this.createOrderStore.changeItemsQd({ key: 'SO_LUONG_QD', value: 0, product: item });
    this.createOrderStore.changeItemsQd({ key: 'PHEP_TINH', value: currentSelectedDvt?.PHEP_TINH, product: item });
    this.createOrderStore.changeItemsQd({ key: 'TILE_QUYDOI', value: currentSelectedDvt?.HESO, product: item });
    this.onQuantityChangeQD(0, item, 0);

    //gan giá bằng giá trong mảng object trả về nếu có không thì lấy giá mặc định
    this.onChangePriceQD(currentSelectedDvt?.GIA, item);
  }


  async onFocus($event: any, item: any) {    
    var isTonKho = await firstValueFrom(this.keygaimStore.tonKho$);
    if (isTonKho?.isTonKho == '1' && item?.HANGHOA_DICHVU==false) {      
      this.currentInput = $event;
      this.onChangeQuantityTonKho($event, item, item?.DVT_QUYDOI == "True" ? "qd" : "normal")
    }
  }
  onChangeQuantityTonKho($event: any, item: any, type: any) {
    // this.isDisabledInput = true;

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
        // this.isDisabledInput = false;
      };
      req.isqd = true;
      req.success = (tonKho: any) => {

        this.createOrderStore.setTonKho({ product: item, value: String(tonKho).toString() });
        this.onChangeQuantityQD($event, item);
        // this.isDisabledInput = false;
      };
      clearTimeout(this.timeout); // hủy timeout trước nếu có
      this.timeout = setTimeout(() => {

        this.productStore.getSLTonKhoProduct(req);
      }, 500);

    } else if (type == "normal") {

      req.error = (tonKho: any) => {

        this.createOrderStore.getCartsList();
        this.createOrderStore.getCurrentCart();
        this.createOrderStore.setTonKho({ product: item, value: String(tonKho).toString() });
        // this.isDisabledInput = false;

      };

      req.success = (tonKho: any) => {
        this.createOrderStore.setTonKho({ product: item, value: String(tonKho).toString() });
        this.onQuantityChange($event, item);
        // this.onChangeQuantity1TonKho($event, item,"normal");
        // this.onFocus($event,item, )
        // this.isDisabledInput = false;
      };
      clearTimeout(this.timeout); // hủy timeout trước nếu có
      this.timeout = setTimeout(() => {

        this.productStore.getSLTonKhoProduct(req);
      }, 500);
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

 onQuantityChange(event: any, product: any) {        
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
    this.createOrderStore.changeSalePrice(req);

    // ← THÊM VÀO ĐÂY
    this.createOrderStore.changeItemsQd({ 
      key: 'SO_LUONG_ORDER', 
      value: event,
      product: product
    });
}

  setDefault(event: any, item: any) {

  }

  onChangePriceQD(event: any, product: any, isSetTT: boolean = true) {
    const request = {
      product: product,
      price: event
    }

    this.createOrderStore.changePrice(request);
    this.createOrderStore.setTt({ product: product, value: (event * product.SO_LUONG_QD) });

    let req = {
      product: product,
      TIEN_GGIA: Math.round(event * product.SO_LUONG_QD * product.TILE_GGIA / 100),
      TILE_GGIA: product.TILE_GGIA
    }
    //THực hiện update lại tiền giảm giá
    this.createOrderStore.changeSalePrice(req);
  }

  onChangePrice(event: any, product: any, isSetTT: boolean = true) {
    const request = {
      product: product,
      price: event
    }

    this.createOrderStore.changePrice(request);
    this.createOrderStore.setTt({ product: product, value: (event * product.quantity) });

    let req = {
      product: product,
      TIEN_GGIA: Math.round(event * product.quantity * product.TILE_GGIA / 100),
      TILE_GGIA: product.TILE_GGIA
    }
    //THực hiện update lại tiền giảm giá
    this.createOrderStore.changeSalePrice(req);
  }

  showNoteInput(item: any) {
    if (item.note == "" || item.note == undefined || item.note == null) {
      this.createOrderStore.showNote(item);
      this.cdr.detectChanges();
    }
  }

  changeNoteInput(event: any, item: any) {
    this.createOrderStore.setNote({ value: event, product: item });
  }


 handleSelectTinhChat(tinhchat: any, item: any) {
  this.currentFeature = tinhchat.value;
  const newThanhTien = (tinhchat.value == 2 || tinhchat.value == 4 || tinhchat.value == 6)
    ? 0 : (item.DON_GIA ?? 0) * (item.quantity ?? 1);

  this.createOrderStore.setFeature({ product: item, value: tinhchat.value });
  this.createOrderStore.setTt({ product: item, value: newThanhTien });
  this.createOrderStore.changeSalePrice({
    product: item,
    TIEN_GGIA: Math.round(newThanhTien * (item.TILE_GGIA ?? 0) / 100),
    TILE_GGIA: item.TILE_GGIA ?? 0
  });
  // this.createOrderStore.getCurrentCart();
}

  trackByProduct(index: number, product: any): string {
    return product.ID;
  }

  onChangeProductName($event: any, item: any) {
    this.createOrderStore.setProductName({ product: item, value: $event });
  }

  changeDvt($event: any, item: any) {
    this.createOrderStore.setDvt({ product: item, value: $event });
  }

  getTotalPriceQD(item: any) {
    if (item?.TINH_CHAT == 3) {
      return item.THANH_TIEN;
    }
    return item.DON_GIA * item.SO_LUONG_QD;
  }

  getTotalPrice(item: any, isDvtQD?: any): number {
    if (item?.TINH_CHAT == 3) {
      return item.THANH_TIEN;
    }

    return item.DON_GIA * item.quantity;
  }

  onChangeTotalPrice($event: any, item: any) {
    // this.createOrderStore.setTt({ product: item, value: $event });

    //thực hiện onchange price dựa trên quantity hiện tại á
    //nếu total price là 1,000 mà quantity là 2 thì price sẽ là 500 á
    const currentQuantity = item.quantity;
    let price = $event / currentQuantity;

    this.onChangePrice(price, item, false);

    let req = {
      product: item,
      TIEN_GGIA: Math.round($event * item.TILE_GGIA / 100),
      TILE_GGIA: item.TILE_GGIA
    }

    //THực hiện update lại tiền giảm giá
    this.createOrderStore.changeSalePrice(req);
  }

  onChangeTotal($event: any, item: any) {
    this.createOrderStore.setTt({ product: item, value: $event });
  }

  onCloseEditMode() {
    this.createOrderStore.getCurrentCart();
    this.createOrderStore.editModeProductName("");
  }

  onChangeThueSuat($event: any, item: any) {
    const request = {
      product: item,
      vat: $event
    }

    this.createOrderStore.changeThueSuat(request);
  }

  findItemThueSuat(data: any) {
    if (!data) return null;
    return this.thueSuatDn.find((x: any) => x.name === data) || null;
  }

  showPopup(item: any) {
    this.currentProduct = item;
    this.content = "Bạn có chắc chắn xóa hàng hóa này không?"
    this.confirmModal.open();
  }

  onSubmit() {
    this.deleteProduct(this.currentProduct);
    this.currentProduct = null;
    this.confirmModal.closeModal();
  }

  getSelectedDVT(data: any, currentDvt: any) {
    for (let i = 0; i < data?.length; i++) {
      const element = data[i];

      if (element?.TEN_QUYDOI == currentDvt) {

        return element;
      }
    }
    // TEN_DV_TINH_QD
  }

  getValue(item: any) {
    return item?.THUE_VAT == null || item?.THUE_VAT == "" || item?.THUE_VAT == undefined ? "KCT" : item?.THUE_VAT;
  }
  formatThreeDecimal(value: number | string): string {
    if (value == null || isNaN(Number(value))) return '';

    const num = Number(value);

    if (num % 1 === 0) {
      return num.toString();
    }

    return num.toFixed(3).replace('.', ',');
  }
onSoLuongTraChange(value: number, item: any) {
  if (value == null || value < 0) {
    item.SO_LUONG_TRA = 0;
    return;
  }

  const maxTra = item.quantity ?? 0;

  if (value > maxTra) {
    item.SO_LUONG_TRA = item.SO_LUONG_TRA ?? 0;
    this.cdr.detectChanges();
    this.notify.showToast('Lỗi', `Số lượng trả không được vượt quá số lượng (${maxTra})`, 'error');
    return;
  }

  item.SO_LUONG_TRA = value;

  // ✅ Lưu SO_LUONG_TRA vào store để không bị mất khi re-render
  this.createOrderStore.changeItemsQd({
    key: 'SO_LUONG_TRA',
    value: value,
    product: item
  });

  const newQty = (item.SO_LUONG_ORDER ?? item.quantity) - value;
  const finalQty = Math.max(0, newQty);

  this.createOrderStore.changeQuantity({ product: item, quantity: finalQty });
  this.createOrderStore.setTt({ product: item, value: item.DON_GIA * finalQty });
  this.createOrderStore.getCurrentCart();
}
async onOrderChange(value: number, item: any) {
  if (value == null || value < 0) return;

  item.SO_LUONG_ORDER = value;
  item.SO_LUONG_TRA = 0; // ✅ reset số lượng trả khi đổi order
  

  const soLuongTra = item.SO_LUONG_TRA ?? 0;
  const finalQty = Math.max(0, value - soLuongTra);

  const keyGaim = await firstValueFrom(this.keygaimStore.dataKeygaimVm$);

  if (item?.DVT_QUYDOI == true || item?.DVT_QUYDOI == 'True') {
    if (keyGaim?.tonKho?.isTonKho == '0' || item?.HANGHOA_DICHVU == true) {
      this.onChangeQuantityQD(finalQty, item);
    } else {
      this.onChangeQuantityTonKho(finalQty, item, 'qd');
    }
  } else {
    if (keyGaim?.tonKho?.isTonKho == '0' || item?.HANGHOA_DICHVU == true) {
      this.onQuantityChange(finalQty, item);
    } else {
      this.onChangeQuantityTonKho(finalQty, item, 'normal');
    }
  }
}
showReturnInputs = new Map<string, boolean>();

toggleReturnInputs(itemUUID: string) {
  const current = this.showReturnInputs.get(itemUUID) ?? false;
  this.showReturnInputs.set(itemUUID, !current);
}
}

