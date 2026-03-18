import { AsyncPipe, Location, NgClass, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, NavigationStart, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { AmSelectComponent } from '@hello_nam/ui-sdk';
import { AmTextareaComponent } from '@hello_nam/ui-sdk';
import { timeOutSlTon } from '@shared/utils/utils';
import { GetSLRequest } from 'app/core/models/request/sale/search-product-request';
import { FormatCurrencyPipe } from 'app/core/pipes/format-currency.pipe';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { ProductStore } from 'app/core/stores/product.store';
import { InputNumberModule } from 'primeng/inputnumber';
import { filter, firstValueFrom, Observable } from 'rxjs';

@UntilDestroy()
@Component({
  selector: 'app-sale-product-detail-order-mobile',
  imports: [AmSelectComponent, InputNumberModule, AmInputComponent, NgClass, FormsModule, ReactiveFormsModule, NgIf, AsyncPipe, FormatCurrencyPipe, AmTextareaComponent],
  templateUrl: './sale-product-detail-order-mobile.component.html',
  styleUrl: './sale-product-detail-order-mobile.component.css'
})
export class SaleProductDetailOrderMobileComponent implements OnInit {
  item: any;
  zero: any = 0;
  featureList: any = [
    { id: 1, name: 'HH, dịch vụ', value: 1 },
    { id: 2, name: 'Khuyến mãi', value: 2 },
    { id: 3, name: 'Chiết khấu', value: 3 },
    { id: 4, name: 'Ghi chú', value: 4 },
    // { id: 5, name: '6- Ghi chú (gõ tiền)', value: 6 },
  ];
  selectedDropDown: any = this.featureList[0];
  dataVm$: Observable<any>;
  dataKeyGaimVm$: Observable<any>;
  isHideSalePrice: boolean = false;
  saleRate: any = 0;
  salePrice: any = 0;
  errorMessage: any;
  thueSuatDn: any = [
    { id: 1, name: '0%', value: '0%' },
    { id: 2, name: '5%', value: '5%' },
    { id: 3, name: '8%', value: '8%' },
    { id: 4, name: '10%', value: '10%' },
    { id: 5, name: 'KCT', value: 'KCT' },
    { id: 5, name: 'KKKNT', value: 'KKKNT' },
  ]
  timeout: any;
  currentInput: any;
  constructor(private keygaimStore: KeygaimStore, private productStore: ProductStore, private router: Router, private createOrderStore: CreateOrderStore, private location: Location, private activeRoute: ActivatedRoute) {
    this.dataVm$ = this.createOrderStore.dataCreateOrderVm$;
    this.dataKeyGaimVm$ = this.keygaimStore.dataKeygaimVm$;

    const navigation = this.router.getCurrentNavigation();
    this.item = navigation?.extras?.state?.['item'] || null;

  }

  async ngOnInit() {
    if (this.item == null) {
      await this.loadItem();
    }
    this.selectedDropDown = { ...this.getSelectedTinhChat(this.item) };
    this.saleRate = this.item?.TILE_GGIA ?? 0;
    this.salePrice = Math.round(this.item?.THANH_TIEN * this.saleRate / 100);
    this.keygaimStore.getConfigFormat5111("FormatNumber5111");
    this.keygaimStore.getConfigDvtQd("DVT_QUYDOI");
    this.keygaimStore.getConfigTonKho("SHOP_TONKHO");
    this.router.events
      .pipe(filter(event => event instanceof NavigationStart), untilDestroyed(this))
      .subscribe(event => {

        if (event.navigationTrigger === 'popstate') {
          // Đây là BACK thật từ mobile

          this.router.navigate(['/sale/create/saleing']); // trang bạn muốn
        }

      });

  }


  async onChangeTinhChat($event: any, item: any) {
    this.isHideSalePrice = false;
    if ($event?.value != 1) {
      this.isHideSalePrice = true;
      //update again saleprice and rate to 0 to the item
      let req = {
        product: item,
        TIEN_GGIA: 0,
        TILE_GGIA: 0
      }
      this.createOrderStore.changeSalePrice(req);
      this.saleRate = 0;
      this.salePrice = 0;

    }

    this.createOrderStore.setFeature({ product: item, value: $event.value });

    if ($event.value == 4 || $event.value == 6) {
      this.createOrderStore.editModeProductName(item.ID);
    } else {
      this.createOrderStore.editModeProductName("");
    }

    await this.reloadProducts();

  }

  onChangeThueSuat($event: any, item: any) {
    const request = {
      product: item,
      vat: $event
    }

    this.createOrderStore.changeThueSuat(request);
  }

  onChangeProductName($event: any, item: any) {
    this.createOrderStore.setProductName({ product: item, value: $event });
    this.reloadProducts();
  }

  onCloseEditMode() {
    this.createOrderStore.getCurrentCart();
    this.createOrderStore.editModeProductName("");
    this.reloadProducts();
  }

  changeDvt($event: any, item: any) {
    this.createOrderStore.setDvt({ product: item, value: $event });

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
    this.reloadProducts();

  }

  getTotalPriceQD(item: any) {
    if (item?.TINH_CHAT == 3) {
      return item.THANH_TIEN;
    }
    return item.DON_GIA * item.SO_LUONG_QD;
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
    this.reloadProducts();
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

  handleSalePrice($event: any, item: any, type: string) {
    let req = {

    }

    if (type == 'amount') {
      //money
      this.salePrice = $event;
      this.saleRate = $event * 100 / item?.THANH_TIEN;

      if (this.saleRate > 100) {
        this.saleRate = 100;
        return;
      }

      req = {
        product: item,
        TIEN_GGIA: this.salePrice,
        TILE_GGIA: this.saleRate
      }

    } else if (type == "percent") {
      //percent
      if (!this.validateSaleRate($event)) {
        return;
      }
      this.salePrice = item?.THANH_TIEN * $event / 100;

      req = {
        product: item,
        TIEN_GGIA: this.salePrice,
        TILE_GGIA: $event
      }
    }


    this.createOrderStore.changeSalePrice(req);

  }

  onQuantityChange($event: any, item: any) {
    //thực hiện change storage nhé
    let request = {
      product: item,
      quantity: $event
    }

    if ($event > 10000000000) {
      let currentInput = $(`#${item?.ID} .p-inputtext`);
      currentInput.val(0);
      item.quantity = 0;
      return;
    }

    this.createOrderStore.changeQuantity(request);
    this.createOrderStore.setTt({ product: item, value: ($event * item.DON_GIA) });
    let req = {
      product: item,
      TIEN_GGIA: Math.round($event * item.DON_GIA * item.TILE_GGIA / 100),
      TILE_GGIA: item.TILE_GGIA
    }
    //THực hiện update lại tiền giảm giá
    this.createOrderStore.changeSalePrice(req);
  }

  handleBack() {
    this.onCloseEditMode();
    this.location.back();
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

  changeNoteInput(event: any, item: any) {
    this.createOrderStore.setNote({ value: event, product: item });
  }

  validateSaleRate(value: number): boolean {
    this.errorMessage = '';

    if (value == null || isNaN(value)) {
      this.errorMessage = 'Giá trị không hợp lệ.';
      return false;
    } else if (value < 0 || value > 100) {
      this.errorMessage = 'Giá trị phải nằm trong khoảng 0 - 100.';
      return false;
    } else {
      this.errorMessage = '';
      return true;
    }
  }

  async onFocus($event: any, item: any) {
    var isTonKho = await firstValueFrom(this.keygaimStore.tonKho$);
    if (isTonKho?.isTonKho == '1'&&item?.HANGHOA_DICHVU==false) {
      this.currentInput = $event;
      this.onChangeQuantityTonKho($event, item, item?.DVT_QUYDOI == "True" ? "qd" : "normal")
    }
  }

  onChangeQuantityTonKho($event: any, item: any, type: any) {
    var currentGroup = '';
    if (item?.NHOM != null && item?.NHOM != undefined) {
      currentGroup = item?.NHOM + item?.MA_VT
    } else {
      currentGroup = item?.MA_VT;
    }

    let req: GetSLRequest = {
      product: item,
      maVt: currentGroup,
      sl: $event,
      currentQuantity: this.currentInput,
      isqd: false,
      error(): void { },
      success(): void { }
    }
    if (type == "qd") {

      req.error = (tonKho: any) => {

        this.createOrderStore.getCartsList();
        this.createOrderStore.getCurrentCart();
        this.createOrderStore.setTonKho({ product: item, value: String(tonKho).toString() });
        this.reloadProducts();

      };
      req.isqd = true;
      req.success = (tonKho: any) => {

        this.createOrderStore.setTonKho({ product: item, value: String(tonKho).toString() });
        this.onChangeQuantityQD($event, item);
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
        this.reloadProducts();
      };

      req.success = (tonKho: any) => {

        this.createOrderStore.setTonKho({ product: item, value: String(tonKho).toString() });
        this.onQuantityChange($event, item);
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

  onChangeTotal($event: any, item: any) {
    this.createOrderStore.setTt({ product: item, value: $event });
  }

  getTotalPrice(item: any): number {
    if (item?.TINH_CHAT == 3 || item?.tinhChat == 3) {
      return item.THANH_TIEN;
    }
    return item.DON_GIA * item.quantity;
  }

  async onChangeTotalPrice($event: any, item: any) {
    // this.createOrderStore.setTt({ product: item, value: $event });

    //thực hiện onchange price dựa trên quantity hiện tại á
    //nếu total price là 1,000 mà quantity là 2 thì price sẽ là 500 á
    const currentQuantity = item.quantity;
    const price = $event / currentQuantity;

    this.onChangePrice(price, item, false);
    await this.loadItem();

    let req = {
      product: item,
      TIEN_GGIA: Math.round($event * item.TILE_GGIA / 100),
      TILE_GGIA: item.TILE_GGIA
    }
    //THực hiện update lại tiền giảm giá
    this.createOrderStore.changeSalePrice(req);


  }

  showEditProductName(item: any) {
    this.createOrderStore.editModeProductName(item.UUID);
  }

  getSelectedTinhChat(item: any) {
    if (item == undefined) {
      return;
    }

    const data = this.featureList.find((data1: any) => {
      return data1.value == item.tinhChat;
    });

    return data;
  }

  //reload products
  private async reloadProducts() {
    //reload 
    const id = this.activeRoute.snapshot.params["id"];

    const cartItems = await firstValueFrom(this.createOrderStore.currentCartItems$);
    
    if (cartItems != null && cartItems != undefined) {
      for (let i = 0; i < cartItems?.length; i++) {
        var element: any = cartItems[i];

        if (element?.ID + "" == id + "") {
          this.item = element;
          this.selectedDropDown = { ...this.getSelectedTinhChat(this.item) };
          this.saleRate = this.item.TILE_GGIA ?? 0;
          this.salePrice = Math.round(this.item.THANH_TIEN * this.saleRate / 100);

          return;
        }
      }
    }


  }

  // @HostListener('window:popstate', ['$event'])
  // onPopState(event: any) {
  //   this.router.navigate(['/sale/create/saleing']);
  // }

  onImageError(event: any) {
    event.target.src = '/assets/images/mobile/product/1.png';
  }
  getValue(item: any) {
    return item?.THUE_VAT == null || item?.THUE_VAT == "" || item?.THUE_VAT == undefined ? "KCT" : item?.THUE_VAT;
  }
  async loadItem() {
    const id = this.activeRoute.snapshot.params["id"];

    this.createOrderStore.getCurrentCart();
    //đợi khi cs giá trị thì mới oke
    const cartItems = await firstValueFrom(this.createOrderStore.currentCartItems$.pipe(
      filter(items => !!items),
      untilDestroyed(this)
    ));

    if (cartItems != null && cartItems != undefined) {
      for (let i = 0; i < cartItems?.length; i++) {
        var element: any = cartItems[i];

        if (element?.ID + "" == id + "") {
          this.item = element;
          this.saleRate = this.item?.TILE_GGIA ?? 0;
          this.salePrice = Math.round(this.item?.THANH_TIEN * this.saleRate / 100);
          return;
        }
      }
    }
  }
}
