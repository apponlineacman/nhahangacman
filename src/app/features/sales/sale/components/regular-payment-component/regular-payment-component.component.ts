import { AsyncPipe, Location, NgClass, NgIf } from '@angular/common';
import { Component, DestroyRef, ElementRef, EventEmitter, inject, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { AmSelectComponent } from '@hello_nam/ui-sdk';
import { getKeyStorage, notiTime, removeBeforeZero } from '@shared/utils/utils';
import { OrderCreateReq, OrderCreateTemp, PrintPdfReq } from 'app/core/models/request/sale/create-order-request';
import { CusStorageManager } from 'app/core/services/storage.service';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { combineLatest, debounceTime, distinctUntilChanged, filter, firstValueFrom, Observable } from 'rxjs';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { DialogModule } from 'primeng/dialog';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { AmCheckboxComponent } from '@hello_nam/ui-sdk';
import { ListInvoiceModalComponent } from '../list-invoice-modal/list-invoice-modal.component';
import { FormatCurrencyPipe } from 'app/core/pipes/format-currency.pipe';
import { ProductStore } from 'app/core/stores/product.store';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { SignalRService } from 'app/core/services/features/bill/bill.service';
import { OrderStore } from 'app/core/stores/sale.store';
import { billTypes, defaultBankInfor } from 'app/core/constant/constant';
import { BillService } from 'app/core/services/api/bill.service';
import { FloatLabelModule } from 'primeng/floatlabel';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { SearchBillRequest } from 'app/core/models/request/bill/search-bill-request';
import { AuthService } from 'app/core/services/api/auth.service';
import { QrcodeRequest } from 'app/core/models/request/bill/create-bill-request';
import { PrintPopupComponent } from '../../order-data/components/print-popup/print-popup.component';
import { MobileStorage } from 'app/core/services/storage/mobile.service';
import { GetSLRequest } from 'app/core/models/request/sale/search-product-request';
import { PaymentActionsComponent } from 'app/features/Order/order-test/pay-test/payment-actions.component';
@UntilDestroy()
@Component({
  selector: 'app-regular-payment-component',
  imports: [
    AmButtonComponent,
    AsyncPipe,
    NgIf,
    AmInputComponent,
    AmSelectComponent,
    ToastModule,
    DialogModule,
    FormsModule,
    ReactiveFormsModule,
    NgClass,
    AmButtonComponent,
    ConfirmModalComponent,
    AmCheckboxComponent,
    ListInvoiceModalComponent,
    FormatCurrencyPipe,
    FloatLabelModule,
    IconFieldModule,
    InputIconModule,
    PrintPopupComponent,
    InputTextModule,
    PaymentActionsComponent
  ],
  templateUrl: './regular-payment-component.component.html',
  styleUrl: './regular-payment-component.component.css',
})
export class RegularPaymentComponentComponent implements OnInit, OnDestroy {
  showPassword: any= true;
  @Input() isShowInforCustomer: boolean = false;
  @Input() fns: any = null;
  @ViewChild('confirmModal') confirmModal!: ConfirmModalComponent;
  @ViewChild('popupPincode') popupPincode!: ConfirmModalComponent;
  @ViewChild('printPopup') printPopup!: PrintPopupComponent;
  @ViewChild('input', { static: false }) inputEl!: ElementRef;

  @ViewChild('invoiceListModal') invoiceListModal!: ListInvoiceModalComponent;
  dataCreateOrderVm$: Observable<any>;
  totalPrice: number = 0;
  paidMoney: number = 0;
  paymentAmount: number = 0;
  ckPercent: number = 0;
  typeTemplateForMain: string = 'BH-Bill-HD';
  isGTGTAttr: boolean = true;
  saleTaxDefault: any = null;
  totalQuantity: string = '';
  isButton: string = '';
  isVisiblePrintPopup: boolean = false;
  saleTax: any = [
    { id: 1, name: '0%', value: 0 },
    { id: 2, name: '5%', value: 5 },
    { id: 3, name: '8%', value: 8 },
    { id: 4, name: '10%', value: 10 },
    { id: 5, name: 'KCT', value: -1 },
    { id: 6, name: 'KKKNT', value: -2 },
  ]
  moneyTax: any = "0";
  methodPayment: Array<any> = [
    { id: 1, name: 'Ngân hàng', value: '5' },
    { id: 2, name: 'Tiền mặt', value: '4' },
    { id: 3, name: 'Công nợ', value: '1' },
  ];
  invoiceTypes: Array<any> = [
    { id: 1, name: 'Hóa đơn gốc', value: 'ROOT' },
    { id: 2, name: 'Hóa đơn điều chỉnh', value: 'DC' },
    { id: 3, name: 'Hóa đơn thay thế', value: 'TT' },
  ];
  selectedInvoiceTypes: any = this.invoiceTypes[0];
  visible: boolean = false;
  selectedMethod: any = this.methodPayment[0];
  viewTotalPrice: any;
  saleOptionsDefault: any = null;
  moneyAfterSale: any = "0";
  tsPercent: number = 0;
  dataVm$: Observable<any>;
  dataKeyGaimVm$: Observable<any>;
  taxSaleAmount: any;
  totalCk: any;

  saleOptions: any = [
    { id: 1, name: '0%', value: 0 },
    { id: 2, name: '15%', value: 15 },
    { id: 3, name: '20%', value: 20 },
    { id: 4, name: '30%', value: 30 },
  ]

  isDiscountTwentyPercent: any = false;
  thueSuatAmount: any;
  totalSalePrice: any;
  inputStyle = {
    'text-align': 'right'
  }
  pinCode: any = "";
  dialogStyle = {
    width: '17rem'
  }

  inputType: any = 'password';
  currentItemOnSearch: any;
  imageQrCode: any;
  mauKyHieuHd: any;
  currentCart: any;
  banksList: any;
  isShowQrcode: boolean = false;


  currentQuantity: any;
  product: any;
  isMobile:any= window.innerWidth <= 768;
  @Output() paymentSuccess = new EventEmitter<void>(); // hoặc truyền data nếu muốn

  constructor(
    protected createOrderStore: CreateOrderStore,
    protected messageService: MessageService,
    protected keygaimStore: KeygaimStore,
    protected toastr: ToastrService,
    protected productStore: ProductStore,
    protected location: Location,
    protected signalService: SignalRService,
    protected orderStore: OrderStore,
    protected billService: BillService,
    protected authService: AuthService,
    protected mobileStorage: MobileStorage,

  ) {
    this.dataVm$ = this.createOrderStore.dataSearchVm$;
    this.dataKeyGaimVm$ = this.keygaimStore.dataKeygaimVm$;
    this.dataCreateOrderVm$ = this.createOrderStore.dataCreateOrderVm$;
    this.loadDefaultTemplate();
    this.orderStore.setFieldStore({ key: 'isShowPopup', data: false });
    this.signalService.startConnection()
  }


  async ngOnInit() {
    this.orderStore.getIsShowPopup$.pipe(untilDestroyed(this)).subscribe(x => {
      if (x == true) {
        this.isVisiblePrintPopup = true;
        this.orderStore.setFieldStore({ key: 'isShowPopup', data: false });
      }

    })
    this.banksList = await firstValueFrom(this.billService.getBanks());

    this.caculateInforPayment();
    await this.isGTGT();
    // this.onChangeDiscount();
    await this.onChangeDiscount();

    this.keygaimStore.getConfigMtt("SUDUNG_MAYTT");
    this.keygaimStore.getSudungIntrust("CKS_REMOTE_USER");
    this.keygaimStore.getSudungHsmMobi("TVAN_CKS_HSM_MOBI");


    combineLatest([

      this.productStore.getIsSaveTemp$,
      this.productStore.getCurrentProductSelect$,
      // this.productStore.getTonKhoItem$,
      this.productStore.getCurrentQuantity$,
    ])
      .pipe(
        debounceTime(300),
        filter(([item, product, currentQuantity]) => item === true),
        // distinctUntilChanged((prev, curr) => prev[0] === curr[0] && prev[1] === curr[1]),
        untilDestroyed(this)
      )
      .subscribe(([item, product, currentQuantity]) => {
        if (item == true) {

          this.currentQuantity = currentQuantity;
          this.product = product;
          this.handleSave(false, true);
          this.productStore.setFieldStore({ key: "isSaveTemp", data: false });
        }
      });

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
      currentQuantity: $event,
      error(): void { },
      success(): void { }
    }

    if (type == "qd") {
      req.error = (tonKho: any) => {
        // this.createOrderStore.getCartsList();
        // this.createOrderStore.getCurrentCart();
        this.createOrderStore.setTonKho({ product: item, value: String(tonKho).toString() });
        // this.isDisabledInput = false;
      };
      req.isqd = true;
      req.success = (tonKho: any) => {
        this.createOrderStore.setTonKho({ product: item, value: String(tonKho).toString() });
      };
      this.productStore.getSLTonKhoSaveProduct(req);
    } else if (type == "normal") {

      req.error = (tonKho: any) => {

        // this.createOrderStore.getCartsList();
        // this.createOrderStore.getCurrentCart();
        this.createOrderStore.setTonKho({ product: item, value: String(tonKho).toString() });
      };

      req.success = (tonKho: any) => {
        this.createOrderStore.setTonKho({ product: item, value: String(tonKho).toString() });
      };

      this.productStore.getSLTonKhoSaveProduct(req);
    }

  }


  focusInput() {
    setTimeout(() => {
      $(this.inputEl.nativeElement).focus();
    }, 0);
  }

  saveOrder(isPrint: boolean = false) {
    //validate here phải chọn sản phẩm vào khách hàng thì mới thanh toán nhé
    //kiểm tra xem có customer chưa 

    var totalAmount = 0;
    if (this.paidMoney > this.viewTotalPrice) {
      totalAmount = this.viewTotalPrice;
    } else {
      totalAmount = this.paidMoney;
    }


    var req: OrderCreateReq = {
      req: {
        isPrint: isPrint,
        totalPaid: totalAmount,
        pinCode: this.pinCode
      },
      onSuccess: async (errorMessage: any) => {
        this.messageService.add({
          severity: errorMessage[0].severity,
          summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
          detail: errorMessage[0].detail,
          life: notiTime
        });
        this.saleOptionsDefault = this.saleOptions[0];
        this.paidMoney = 0;
        this.paymentSuccess.emit();
        this.visible = false;
        this.confirmModal.closeModal();

        //thực hiện lưu lại pincode vào storage nếu có
        if (this.pinCode != '') {
          // CusStorageManager.saveToLocalStorage("cod", this.pinCode);
          await this.mobileStorage.set("cod", this.pinCode);
        }

      },
      onFail: (errorMessage: any) => {
        this.messageService.add({
          severity: errorMessage[0].severity,
          summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
          detail: errorMessage[0].isErrorIntrust ? errorMessage[0].detail.replace(/INTRUST/g, "") : errorMessage[0].detail,
          life: notiTime
        });
        CusStorageManager.removeFromLocalStorage("cod");

        this.visible = false;
        this.confirmModal.closeModal();
        this.pinCode = "";
      }
    }


    this.createOrderStore.saveOrder(req);
  }

  async selectTax($event: any) {
    if ($event.value == 0) {
      this.createOrderStore.updateCartField({ key: 'ts', value: 0 });

      this.viewTotalPrice = this.caculateMoneyAfterCk(this.totalPrice, this.totalSalePrice);
      this.moneyTax = "0";
      // this.createOrderStore.getCurrentCart();
      return;
    }

    this.createOrderStore.updateCartField({ key: 'ts', value: $event.value });
    this.moneyTax = this.caculatePaid(this.totalPrice - this.totalSalePrice, ($event.value==-1||$event.value==-2)?0:$event.value);

    this.viewTotalPrice = this.caculateMoneyCombineTaxAndSale(this.totalPrice, this.moneyTax, this.totalSalePrice);
    this.paidMoney = this.viewTotalPrice;
    // this.createOrderStore.getCurrentCart();
    this.createOrderStore.updateCartField({ key: 'TONGTIEN', value: this.viewTotalPrice });
    if (this.selectedMethod.value == '5' && this.isShowQrcode == true) {

      await this.generateQrCode(this.currentItemOnSearch?.LogoQrBase64, this.viewTotalPrice, this.mauKyHieuHd, this.currentCart?.soHd, this.currentCart?.customer);
    }
  }

  async changePaymentMethod($event: any) {
    this.selectedMethod = this.methodPayment.find(item => item.value == $event.value);
    if (this.selectedMethod.value == '4') {
      //cập nhật tien phải trả là 4
      this.createOrderStore.setFieldStore({ key: 'tienKhachTra', data: this.viewTotalPrice });
    }
    if (this.selectedMethod.value == '6') {
      // this.paidMoney = 0;
      this.paidMoney = this.viewTotalPrice;
      this.paymentAmount = 0;
      this.createOrderStore.setFieldStore({ key: 'tienKhachTra', data: null });
    }
    else if (this.selectedMethod.value == '5') {
      this.paymentAmount = 0;
      if (this.isShowQrcode == true) {
        await this.generateQrCode(this.currentItemOnSearch?.LogoQrBase64, this.viewTotalPrice, this.mauKyHieuHd, this.currentCart?.soHd, this.currentCart?.customer);
      }
      this.createOrderStore.setFieldStore({ key: 'tienKhachTra', data: null });
    }
    // this.createOrderStore.setFieldStore({ key: 'tienKhachTra', data: null });
    this.createOrderStore.updateCartField({ key: 'pttt', value: $event.value });
  }

  changePaymentAmount(event: any) {
    if (event > 9999999999) {
      return;
    }

    if (event == 0) {
      this.createOrderStore.updateCartField({ key: 'pttt', value: 1 });
      this.paymentAmount = 0;

    } else if (event - this.viewTotalPrice > 0) {
      this.createOrderStore.updateCartField({ key: 'pttt', value: this.selectedMethod.value });
      this.paymentAmount = event - this.viewTotalPrice;
    } else {
      this.createOrderStore.updateCartField({ key: 'pttt', value: this.selectedMethod.value });
      this.paymentAmount = 0;
    }

    this.paidMoney = event;
    this.createOrderStore.updateCartField({ key: 'TONGTIEN', value: event });
    this.createOrderStore.setFieldStore({ key: 'tienKhachTra', data: event });
  }

  handlePdf() {
    var totalAmount = 0;
    if (this.paidMoney > this.viewTotalPrice) {
      totalAmount = this.viewTotalPrice;
    } else {
      totalAmount = this.paidMoney;
    }

    var req: OrderCreateTemp = {
      req: {
        isPrint: false,
        totalPaid: totalAmount,
      },
      isPdf: true,
      isBill: false,
      type: "Print",
      isSaveTemp: false,
      onSuccess: (errorMessage: any) => {
        if (errorMessage[0].severity != 'error') {
          this.isVisiblePrintPopup = true;
          this.saleOptionsDefault = this.saleOptions[0];
          this.paidMoney = 0;
          this.paymentSuccess.emit();
        } else {
          this.messageService.add({
            severity: errorMessage[0].severity,
            summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
            detail: errorMessage[0].detail,
            life: notiTime
          });
        }
      }
    }

    this.createOrderStore.saveTempOrder(req);

  }

  showPopupHandlePrintBill() {
    this.handlePrintBill();
  }
  showPopupHandlePrint() {
    this.handlePrint();
  }
  showPopupHandleSave() {
    this.savePdf();
    // this.isVisiblePrintPopup = true;
  }

  showPopupHandlePdf() {
    this.handlePdf();
    // this.isVisiblePrintPopup = true;
  }

  handleSave(isShowNoti: boolean = true, isRun: boolean = false) {
    var totalAmount = 0;
    if (this.paidMoney > this.viewTotalPrice) {
      totalAmount = this.viewTotalPrice;
    } else {
      totalAmount = this.paidMoney;
    }

    var req: OrderCreateTemp = {
      req: {
        isPrint: false,
        totalPaid: totalAmount,
      },
      isPdf: false,
      isBill: false,
      type: "Demo",
      isSaveTemp: true,
      onSuccess: (errorMessage: any) => {
        if (isShowNoti == true) {
          // this.messageService.add({
          //   severity: errorMessage[0].severity,
          //   summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
          //   detail: errorMessage[0].detail,
          //   life: 1300
          // });
          this.toastr.success('Lưu tạm đơn hàng thành công');
        }
        if (isRun) {
          this.onChangeQuantityTonKho(this.currentQuantity, this.product, this.product?.DVT_QUYDOI == "True" ? "qd" : "normal");
        }

        // this.saleOptionsDefault = this.saleOptions[0];
        // this.paidMoney = 0;
        // this.paymentSuccess.emit();
      }
    }

    this.createOrderStore.saveTempOrder(req);
  }

  handlePrint() {
    this.keygaimStore.getConfigQrcodeInfo("QRCODE_INFO");
    var totalAmount = 0;
    if (this.paidMoney > this.viewTotalPrice) {
      totalAmount = this.viewTotalPrice;
    } else {
      totalAmount = this.paidMoney;
    }

    var req: OrderCreateTemp = {
      req: {
        isPrint: false,
        totalPaid: totalAmount,
      },
      isPdf: false,
      isBill: true,
      isSaveTemp: false,
      type: "Demo",
      onSuccess: (errorMessage: any) => {
        // this.messageService.add({
        //   severity: errorMessage[0].severity,
        //   summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
        //   detail: errorMessage[0].detail,
        //   life: 1300
        // });
        // this.saleOptionsDefault = this.saleOptions[0];
        // this.paidMoney = 0;
        // this.paymentSuccess.emit();

        // this.messageService.add({
        //   severity: errorMessage[0].severity,
        //   summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
        //   detail: errorMessage[0].detail,
        //   life: notiTime
        // });
        // if (errorMessage[0].severity != 'error') {
        //   this.isVisiblePrintPopup = true;

        // }
      }
    }

    this.createOrderStore.saveTempOrder(req);
  }

  async savePdf() {
    const currentCart = await firstValueFrom(this.createOrderStore.getCurrentCart$);

    const req: PrintPdfReq = {
      req: {
        id: currentCart?.shop_id,
        inchuyendoi: false,
        type: "PDF",
        removeInvoice: "0"
      },

      onFail: (errorMessage: any) => {
        this.messageService.add({
          severity: errorMessage[0].severity,
          summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
          detail: errorMessage[0].detail,
          life: notiTime
        });

        if (errorMessage[0].severity != "error") {
        }
      },
      onSuccess: (errorMessage: any) => {
        this.isVisiblePrintPopup = true;

      }
    }
    this.orderStore.printPdf(req);
  }

  async handlePrintBill() {
    const currentCart = await firstValueFrom(this.createOrderStore.getCurrentCart$);

    this.orderStore.updateOrderInfo(null);
    this.orderStore.getDetailOrder(currentCart.shop_id);

    this.billService.printerBill(billTypes[0]).subscribe(item => {
      this.signalService.joinGroup(item.Data.JobId);
    });
    this.isVisiblePrintPopup = true;
  }


  async isGTGT() {
    var mau = getKeyStorage()?.mauHd;
    let mauHd = CusStorageManager.getFromLocalStorage(`${mau}`);


    this.keygaimStore.mauKiHieu$.pipe(untilDestroyed(this)).subscribe(item => {
      mauHd = item?.SHOP_MAUSO;
      this.mauKyHieuHd = mauHd + item?.SHOP_KIHIEU;

      if (mauHd != null && mauHd != undefined && mauHd != "") {
        if (JSON.parse(mauHd) == "1") {
          this.createOrderStore.updateCartField({ key: 'isSaleTwentyPercent', value: null });
          this.isGTGTAttr = true;
          return;
        }
        this.isGTGTAttr = false;
        this.saleTaxDefault = { ...this.saleTax.find((item1: any) => item1?.value.toString() == '0') };
        this.moneyTax = 0;
        return;
      }


      this.isGTGTAttr = false;
      this.saleTaxDefault = { ...this.saleTax.find((item1: any) => item1?.value.toString() == '0') };
      this.moneyTax = 0;
      return;
    })


  }

  caculateInforPayment() {

    combineLatest([
      this.createOrderStore.getCurrentCartWithoutNote$,
      this.keygaimStore.ttu$,
      this.keygaimStore.tsHd$,
    ]).
      pipe(untilDestroyed(this))
      .subscribe(async ([cart, tt, tshd]) => {
        this.currentCart = cart;

        this.selectedMethod = cart?.pttt
          ? { ...this.methodPayment.find(item => item.value == cart?.pttt) }
          : { ...this.methodPayment[0] };

        this.saleOptionsDefault = {
          ...this.saleOptions.find((item: any) => item?.value.toString() == cart?.ck),
        };

        if ((tt == "133" || tt == "200") && tshd?.TSHD == "1") {

          this.saleTaxDefault = { ...this.saleTax.find((item: any) => item?.value.toString() == '0') }
        } else if ((tt == "133" || tt == "200") && tshd?.TSHD == "0") {
          this.saleTaxDefault = {
            ...this.saleTax.find((item: any) => item?.value.toString() == cart?.ts),
          };

          this.moneyTax = this.caculatePaid(this.totalPrice - this.totalSalePrice, (this.saleTaxDefault.value==-1||this.saleTaxDefault.value==-2)?0:this.saleTaxDefault.value);
          this.viewTotalPrice = this.totalPrice - this.totalSalePrice + this.moneyTax;
          this.paidMoney = this.viewTotalPrice;
          this.createOrderStore.updateCartField({ key: 'TONGTIEN', value: this.viewTotalPrice });
        }
        this.selectedInvoiceTypes = {
          ...this.invoiceTypes.find((item: any) => item?.value.toString() == cart?.invoiceType)
        }
        this.isShowQrcode = cart?.isShowQrcode;
        if (this.selectedMethod.value == '5' && cart?.pttt == '5' && this.isShowQrcode == true) {
          await this.generateQrCode(this.currentItemOnSearch?.LogoQrBase64, this.viewTotalPrice, this.mauKyHieuHd, this.currentCart?.soHd, this.currentCart?.customer);
        }
      })


    combineLatest([
      this.createOrderStore.totalPrice$,
      this.createOrderStore.totalQuantity$,
      this.createOrderStore.totalTaxt$,
      this.keygaimStore.ttu$,
      this.keygaimStore.tsHd$,
      this.createOrderStore.totalSalePrice$,
      this.createOrderStore.totalCk$
    ])
      .pipe(untilDestroyed(this))
      .subscribe(async ([price, quantity, totalTax, tt, tshd, totalSalePrice, totalCk]) => {
        this.totalQuantity = quantity.toString();
        this.totalPrice = Math.ceil(price);
        this.thueSuatAmount = totalTax;

        this.tsPercent = this.saleTaxDefault?.value;

        this.totalSalePrice = (tt == "88" ? 0 : totalSalePrice);
        this.totalCk = totalCk;

        if ((tt == "133" || tt == "200") && tshd?.TSHD == "1") {
          this.saleTaxDefault = { ...this.saleTax.find((item: any) => item?.value.toString() == '0') }
          this.moneyTax = this.thueSuatAmount;

        } else {
          this.moneyTax = this.caculatePaid(this.totalPrice - this.totalSalePrice, this.tsPercent);
        }

        const rawPrice = this.caculateMoneyCombineTaxAndSale(this.totalPrice, this.moneyTax, this.totalSalePrice) + (tt == "88" ? - this.taxSaleAmount : 0)
        this.viewTotalPrice = isNaN(rawPrice) ? 0 : rawPrice;
        this.paidMoney = this.viewTotalPrice;
        this.createOrderStore.updateCartField({ key: 'TONGTIEN', value: this.viewTotalPrice });

        if (this.selectedMethod.value == '5' && this.isShowQrcode == true) {

          await this.generateQrCode(this.currentItemOnSearch?.LogoQrBase64, this.viewTotalPrice, this.mauKyHieuHd, this.currentCart?.soHd, this.currentCart?.customer);
        }
        this.createOrderStore.setFieldStore({ key: 'tienKhachTra', data: this.viewTotalPrice });
      });

  }

  caculateMoneyCombineTaxAndSale(totalPrice: any, taxPrice: any, salePrice: any) {
    return totalPrice - salePrice + parseInt(taxPrice);
  }

  caculateMoneyAfterTax(totalPrice: any, paidPrice: any) {
    return totalPrice + paidPrice;
  }

  caculateMoneyAfterCk(totalPrice: any, salePrice: any) {
    return totalPrice - salePrice;
  }

  caculatePaid(totalPrice: any, percent: any) {
    return totalPrice * (Number(percent) / 100)
  }

  ngOnDestroy(): void {
  }

  async confirm(type: string) {
    //thực hiện kiểm tra xem là đã có sản phẩm or là khách hàng chưa
    var currentCart = await firstValueFrom(this.createOrderStore.getCurrentCart$);
    if (currentCart?.items.length <= 0 || currentCart?.customer?.ID == null) {
      this.toastr.error('Bạn chưa chọn sản phẩm hoặc khách hàng');
      return;
    }
    this.visible = !this.visible;
    this.isButton = type;
    this.confirmModal.open();
  }

  async onSubmit(isIntrust?: any, isMtt?: any) {
    var isCheckMtt = await firstValueFrom(this.keygaimStore.sudungMtt$);
    if (isIntrust && this.pinCode == "") {
      // var code = CusStorageManager.getFromLocalStorage("cod");
      var code: any = await this.mobileStorage.get("cod");

      if (code != null) {
        this.pinCode = code;
      } else {
        if (isMtt == '1') {
          this.popupPincode.open();
          return;
        } else {
          if (isCheckMtt == '1') {
            this.popupPincode.open();
            return;
          }
        }
      }
    }

    var code: any = await this.mobileStorage.get("cod");
    if (this.isButton == 'TT') {
      this.saveOrder();
    } else if (this.isButton == 'TTPRINT') {
      this.orderStore.setFieldStore({ key: 'fn', data: 'save' })
      this.saveOrder(true)
    }
  }

  closeModal() {
    this.visible = false;
  }

  async onChangeDiscount($event?: any) {
    if ($event != null) {
      this.createOrderStore.updateCartField({ key: 'isSaleTwentyPercent', value: $event });
      this.createOrderStore.getCurrentCart();
    }

    combineLatest([
      this.createOrderStore.totalSaleAmount$,
      this.createOrderStore.getCurrentCartWithoutNote$,
      this.keygaimStore.ttu$,
    ]).
      pipe(untilDestroyed(this))
      .subscribe(async ([totalSaleAmount, cart, tt]) => {
        if (tt == "88") {
          this.isDiscountTwentyPercent = cart?.isSaleTwentyPercent;
          if (cart.isSaleTwentyPercent == true) {

            this.taxSaleAmount = this.saleTwentyPercent(totalSaleAmount);

            this.viewTotalPrice = this.totalPrice - this.totalSalePrice - this.taxSaleAmount;

            this.paidMoney = this.viewTotalPrice;
            this.createOrderStore.updateCartField({ key: 'TONGTIEN', value: this.paidMoney });
          } else if (cart.isSaleTwentyPercent == false) {
            this.taxSaleAmount = 0;
            this.viewTotalPrice = this.totalPrice - this.totalSalePrice - this.taxSaleAmount;
            this.paidMoney = this.viewTotalPrice;
            this.createOrderStore.updateCartField({ key: 'TONGTIEN', value: this.paidMoney });
          } else {
            this.taxSaleAmount = 0;
          }
          this.createOrderStore.updateCartField({ key: 'taxSaleAmount', value: this.taxSaleAmount });

        }
      });
    if (this.selectedMethod.value == '5' && this.isShowQrcode == true) {

      await this.generateQrCode(this.currentItemOnSearch?.LogoQrBase64, this.viewTotalPrice, this.mauKyHieuHd, this.currentCart?.soHd, this.currentCart?.customer);
    }
  }

  saleTwentyPercent(number: number) {
    return (number * 20) / 100;
  }

  caculateSaleAmount() {

  }

  changeInvoiceTypes($event: any) {
    if ($event.value == "DC" || $event.value == "TT") {
      this.invoiceListModal.open($event.value);

    } else {
      this.createOrderStore.updateCartField({ key: 'invoiceType', value: "ROOT" });
      this.createOrderStore.updateCartField({ key: 'rootInvoiceId', value: "" });
      this.createOrderStore.updateCartField({ key: 'note', value: "" });
      this.createOrderStore.getCurrentCart();
    }
  }

  onSetOption() {
    if (this.selectedInvoiceTypes.value == "ROOT") {
      this.selectedInvoiceTypes = { ...this.invoiceTypes[0] };
      this.createOrderStore.updateCartField({ key: 'note', value: "" });
      this.createOrderStore.getCurrentCart();
    } else if (this.selectedInvoiceTypes.value == "DC") {
      this.selectedInvoiceTypes = { ...this.invoiceTypes[1] };
    } else {
      this.selectedInvoiceTypes = { ...this.invoiceTypes[2] };
    }
  }

  handleBack() {
    this.location.back();
  }

  changePinCode($event: any) {
    this.pinCode = $event;
  }

  async subPincode() {
    if (this.pinCode != "") {
      this.popupPincode.closeModal();
      await this.onSubmit("");
      this.createOrderStore.setIsErrorIntrust(true);
    }
  }

  subPinCd() {
    if (this.pinCode == "") {
      this.popupPincode.open();
      return;
    }
    const req: OrderCreateReq = {
      req: {
        isPrint: false,
        totalPaid: 0,
        pinCode: this.pinCode
      },
      onSuccess: (errorMessage: any) => {
        this.messageService.add({
          severity: errorMessage[0].severity,
          summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
          detail: errorMessage[0].detail,
          life: notiTime
        });
        this.saleOptionsDefault = this.saleOptions[0];
        this.paidMoney = 0;
        this.paymentSuccess.emit();
        this.visible = false;
        this.confirmModal.closeModal();
        this.popupPincode.closeModal();

      },
      onFail: (errorMessage: any) => {
        this.messageService.add({
          severity: errorMessage[0].severity,
          summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
          detail: errorMessage[0].isErrorIntrust ? errorMessage[0].detail.replace(/INTRUST/g, "") : errorMessage[0].detail,
          life: notiTime
        });
        CusStorageManager.removeFromLocalStorage("cod");

        this.confirmModal.closeModal();
        this.popupPincode.closeModal();
      }
    }
    this.createOrderStore.signXml(req);
  }

  showHidePassword() {
    if (this.inputType === 'password') {
      this.inputType = 'text';
      this.showPassword = false;
    } else {
      this.inputType = 'password';
      this.showPassword = true;
    }
  }

  submitUsbToken() {
     const req: OrderCreateReq = {
      req: {
        isPrint: false,
        totalPaid: 0,
        pinCode: this.pinCode
      },
      onSuccess: (errorMessage: any) => {
        this.messageService.add({
          severity: errorMessage[0].severity,
          summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
          detail: errorMessage[0].detail,
          life: notiTime
        });
        this.saleOptionsDefault = this.saleOptions[0];
        this.paidMoney = 0;
        this.paymentSuccess.emit();
        this.visible = false;
        this.confirmModal.closeModal();
        this.popupPincode.closeModal();

      },
      onFail: (errorMessage: any) => {
        this.messageService.add({
          severity: errorMessage[0].severity,
          summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
          detail: errorMessage[0].isErrorIntrust ? errorMessage[0].detail.replace(/INTRUST/g, "") : errorMessage[0].detail,
          life: notiTime
        });
        CusStorageManager.removeFromLocalStorage("cod");

        this.confirmModal.closeModal();
        this.popupPincode.closeModal();
      }
    }
    this.createOrderStore.signUsbToken(req)
  }

  loadDefaultTemplate() {
    //lấy form html css rồi append all style k-table and <br /> vào mẫu có sẵn dc guiwr ve tu server
    //ta se show len html
    const request: SearchBillRequest = {
      Keyword: '',
      PageNumber: 1,
      PageSize: 10,
      SortBy: '',
      SortDir: '',
      Status: '',
      type: this.typeTemplateForMain,
      userId: parseInt(this.authService.getUserIdFromToken()!)
    }
    this.createOrderStore.isSetTemplateDefault$.pipe(untilDestroyed(this)).subscribe(x => {
      this.billService.getBillByUser(request).pipe(untilDestroyed(this)).subscribe({
        next: async (response) => {
          var mauKyHieu = await firstValueFrom(this.keygaimStore.mauKiHieu$);

          var defaultBill = response.Data.find((item: any) => item.IsDefault == true);
          this.currentItemOnSearch = defaultBill != null ? defaultBill : response.Data[0];

          if (this.selectedMethod.value == '5' && this.isShowQrcode == true) {
            await this.generateQrCode(this.currentItemOnSearch?.LogoQrBase64, this.viewTotalPrice, mauKyHieu?.SHOP_MAUSO + mauKyHieu?.SHOP_KIHIEU, this.currentCart?.soHd, this.currentCart?.customer);
          }
        },
        error: (err) => {
          // _this.notificationService.showToast("Lỗi", "Lưu thất bại", 'error');
        }
      });
    })
  }

  async generateQrCode(base64: string, totalAmount: number, mauKyHieu: any, soHd: any, customer: any) {
    var maxSoHd = await this.orderStore.loadMaxSoHd();
    var tk_qrcode = defaultBankInfor.tk_qrcode;
    var nh_qrcode = defaultBankInfor.nh_qrcode;
    var ten_tkqrcode = defaultBankInfor.ten_tkqrcode;
    var bankCode = '';
    var bankBin = '';
    let bankData: any = []

    if (this.banksList) {
      bankData = this.banksList?.Data;
      bankBin = nh_qrcode.split('-')[0].trim();

      // var maxSoHd = await firstValueFrom(this.orderStore.getMaxSHdon$);

      var code = bankData.filter((x: any) => x.bin == bankBin);
      if (code?.length > 0) {
        bankCode = code[0]?.code;
      }

      this.keygaimStore.qrcodeInfo$.subscribe(item => {

        if (item?.TK_QRCODE != '' && item?.TK_QRCODE != undefined) {
          tk_qrcode = item?.TK_QRCODE
        }
        if (item?.NH_QRCODE != '' && item?.NH_QRCODE != undefined) {
          nh_qrcode = item?.NH_QRCODE;
        }
        if (item?.TEN_TK_QRCODE != '' && item?.TEN_TK_QRCODE != undefined) {
          ten_tkqrcode = item?.TEN_TK_QRCODE;
        }

        bankBin = nh_qrcode.split('-')[0].trim();

        var code = bankData.filter((x: any) => x.bin == bankBin);
        if (code?.length > 0) {
          bankCode = code[0]?.code;
        }

      })

      var pureBase64 = "";
      if (base64 != "" && base64 != null && base64 != undefined) {
        pureBase64 = base64.split(',')[1];
      }
      const description = (customer?.MST != "" && customer?.MST != null ? customer?.MST : (customer?.SO_CMT != "" && customer?.SO_CMT != null ? customer?.SO_CMT : customer?.NHOM + customer?.MA_VT)) + ` Thanh toan HD ${mauKyHieu} ${parseInt(maxSoHd?.Data) + 1}`;

      //gội api generate qrcode here á
      const req: QrcodeRequest = {
        BankBin: bankBin,
        BankCode: bankCode,
        BankAccountNumber: tk_qrcode,
        Description: description,
        TotalAmount: totalAmount,
        LogoBase64: pureBase64,
      }

      setTimeout(async () => {
        const response = await firstValueFrom(this.billService.generateQrcode(req));

        if (response?.StatusCode == 200) {
          this.imageQrCode = `data:image/png;base64, ${response.Data}`
          // return response.Data;
        }
        return "";

      }, 1300)
    }


  }

  changeQrcodeStatus($event: any) {
    this.createOrderStore.updateCartField({ key: 'isShowQrcode', value: $event, isGetCart: $event });
    this.isShowQrcode = $event;
  }

  onClosePrintPopup() {
    this.isVisiblePrintPopup = false;
  }
}
