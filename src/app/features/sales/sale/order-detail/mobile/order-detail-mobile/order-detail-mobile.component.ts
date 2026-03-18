import { AsyncPipe, DatePipe, NgFor, NgIf } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { Observable } from 'rxjs';
import { OrderCreateReq, PrintPdfReq } from 'app/core/models/request/sale/create-order-request';
import { billTypes } from 'app/core/constant/constant';
import { MessageService } from 'primeng/api';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { AuthService } from 'app/core/services/api/auth.service';
import { ToastModule } from 'primeng/toast';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { FormatCurrencyPipe } from 'app/core/pipes/format-currency.pipe';
import { AmButtonComponent, TableConfig } from '@hello_nam/ui-sdk';
import { OrderStore } from 'app/core/stores/sale.store';
import { InvoiceService } from 'app/core/services/api/invoice.service';
import { BillService } from 'app/core/services/api/bill.service';
import { SignalRService } from 'app/core/services/features/bill/bill.service';
import { InputNumberModule } from 'primeng/inputnumber';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AuthStore } from 'app/core/stores/auth.store';
import { AmDialogComponent } from '@hello_nam/ui-sdk';
import { OrderDetailProductPopupComponent } from '../order-detail-product-popup/order-detail-product-popup.component';
import { CusStorageManager } from 'app/core/services/storage.service';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { FloatLabelModule } from 'primeng/floatlabel';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { InputTextModule } from 'primeng/inputtext';
import { notiTime } from '@shared/utils/utils';
import { PrintPopupComponent } from '../../../order-data/components/print-popup/print-popup.component';


@UntilDestroy()
@Component({
  selector: 'app-order-detail-mobile',
  imports: [ButtonModule,
    CardModule,
    TableModule,
    NgFor,
    NgIf,
    ButtonModule,
    AsyncPipe,
    FormsModule,
    ReactiveFormsModule,
    InputNumberModule,
    DatePipe,
    FormatCurrencyPipe,
    ToastModule,
    AmButtonComponent,
    ConfirmModalComponent,
    AmDialogComponent,
    FloatLabelModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    OrderDetailProductPopupComponent,
    PrintPopupComponent
  ],
  templateUrl: './order-detail-mobile.component.html',
  styleUrl: './order-detail-mobile.component.css'
})
export class OrderDetailMobileComponent {

  @Input('isVisible') isVisible!: boolean;
  @Output() onClose = new EventEmitter<void>();
  @Output() onSearchData = new EventEmitter<void>();
  dataKeyGaimVm$: Observable<any>;
  dataVm$: Observable<any>;
  totalQuantity!: string;
  totalProduct: string = "0";
  headerTitle: string = "Chi tiết hóa đơn"

  dialogStyle = {
    width: '90%'
  }
  fns: any = {
    isSeePdfHddt: true,
    isPrintBill: true,
  }
  item: any;
  showPassword: boolean = true;
  inputType: string = 'password';

  routes = {
    isSeePdfHddt: '/sale/printpdf',
    isPrintBill: '/bill/print',
  };
  isShowDetailProduct: boolean = false;
  isVisiblePrintPopup: boolean = false;
  dialogStylePincode = {
    // width: '90%'
    width: '17rem'

  }
  constructor(
    private route: Router,
    private activeRoute: ActivatedRoute,
    private orderStore: OrderStore,
    private invoiceService: InvoiceService,
    private billService: BillService,
    private signalRService: SignalRService,
    private messageService: MessageService,
    private keyGaimStore: KeygaimStore,
    private authService: AuthService,
    private router: Router,
    private authStore: AuthStore,
    private createOrderStore: CreateOrderStore

  ) {
    this.authStore.setTimeout("order");

    this.dataVm$ = this.orderStore.dataOrderVm$
    this.dataKeyGaimVm$ = this.keyGaimStore.dataKeygaimVm$;
    this.fns = this.authService.checkPermissions(this.routes);

  }

  columns = [
    // { id: 0, title: 'Mã hàng', hidden: false, className: 'cell-code', field: 'productId' },
    // { id: 1, title: 'Tên hàng', hidden: false, className: '', field: 'product.name' },
    // { id: 2, title: 'Số lượng', hidden: false, className: 'cell-soLuong', field: 'quantity' },
    // { id: 3, title: 'Đơn giá', hidden: false, className: '', field: 'product.price' },
    // { id: 4, title: 'Giảm giá', hidden: false, className: '', field: 'giamGia' },
    // { id: 5, title: 'Giá bán', hidden: false, className: 'cell-auto', field: 'product.price' },
    // { id: 6, title: 'Thành tiền', hidden: false, className: 'cell-auto', field: 'totalPrice', type: 'money'},
    { id: 0, title: 'Mã hàng', isShow: true, field: 'MA', className: 'cell-mahang' },
    { id: 1, title: 'Tên hàng', isShow: true, field: 'TEN', className: 'cell-tensp' },
    { id: 2, title: 'ĐVT', isShow: true, field: 'DV_TINH', fieldDVTQd: 'TEN_DV_TINH_QD', className: 'cell-dvt', type: 'QD' },
    { id: 2, title: 'Số lượng', isShow: true, field: 'SO_LUONG', fieldDVTQd: 'SO_LUONG_QD', className: 'cell-soluong', type: 'QD' },
    { id: 3, title: 'Đơn giá', isShow: true, field: 'DON_GIA', type: 'money', className: 'cell-tien' },
    { id: 4, title: 'Tiền giảm giá', isShow: true, field: 'TIEN_GGIASP', type: 'money', className: 'cell-tien' },
    { id: 6, title: 'Thành tiền', isShow: true, field: 'THANH_TIEN', type: 'money', className: 'cell-tien' },
    { id: 7, title: 'Tính chất', isShow: true, field: 'TINH_CHAT', className: 'cell-tinhchat', type: 'tinhchat' },
    { id: 8, title: 'Thuế VAT', isShow: true, field: 'THUE_VATSP', className: 'cell-tinhchat' },
    { id: 9, title: 'Dịch vụ', isShow: true, field: 'HANGHOA_DICHVU', className: 'cell-tinhchat', type: 'checkbox' },
    { id: 10, title: 'Giảm thuế', isShow: true, field: 'TIEN_GIAMTHUE', className: 'cell-tinhchat', type: 'money' },
  ]

  orders = [
    { orderId: 1, tenHang: 'Sữa', soLuong: 1, gia: 300000, giamGia: 0, giaBan: 900000, total: 1000000 },
    { orderId: 2, tenHang: 'Rau cải', soLuong: 1, gia: 300000, giamGia: 0, giaBan: 900000, total: 1000000 },
    { orderId: 3, tenHang: 'Sữa chua', soLuong: 1, gia: 300000, giamGia: 0, giaBan: 900000, total: 1000000 },
  ]

  tableConfig: TableConfig = {
    isSortIconColumn: false,
    isCheckbox: false,
    columns: this.columns
  };
  id: string = "";
  pinCode: any;
  @ViewChild('input', { static: false }) inputEl!: ElementRef;
  @ViewChild('popupPincode') popupPincode!: ConfirmModalComponent;

  ngOnInit(): void {
    this.get();
    this.getTotalQuantity();
    this.signalRService.startConnection();
    this.keyGaimStore.getConfigPhienBan("PHIENBAN");
    this.keyGaimStore.getConfigMtt("SUDUNG_MAYTT");
    this.keyGaimStore.getSudungIntrust("CKS_REMOTE_USER");

  }

  get() {
    // const id = this.activeRoute.snapshot.params["id"];
    // this.id = id;
    // this.orderStore.getDetailOrder(id);
  }

  getTotalQuantity() {
    this.dataVm$.pipe(untilDestroyed(this)).subscribe(item => {
      const currentOrderDetails = item.getOrder?.Products;
      // const totalQuantity = currentOrderDetails != null || currentOrderDetails != undefined ? currentOrderDetails.reduce((sum: any, item: any) => sum + item.SO_LUONG, 0) : '';
      this.totalProduct = currentOrderDetails?.length;
      // this.totalQuantity = totalQuantity;
    })
  }

  handlePrintInvoicePdf() {
    this.invoiceService.printInvoiceMain();
  }

  handlePrintBill() {
    this.billService.printBill();
  }

  handlePrinter() {
    this.billService.printerBill(billTypes[0]).pipe(untilDestroyed(this)).subscribe(item => {
      this.signalRService.joinGroup(item.Data.JobId);
    })
  }

  handlePdf(shopId: string) {
    const req: PrintPdfReq = {
      req: {
        id: shopId,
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

  isCheckEmpty(item: string) {
    if (item == "" || item == undefined || item == null) {
      return "";
    }

    return item;
  }

  showPopupPrint() {
    this.handlePrinter();
    this.isVisiblePrintPopup = true;
  }

  handleClickItem(item: any) {
    this.router.navigate(['/sale/create/product-detail', item.ID], { state: { item } });
  }

  appendPadZero(data: string) {
    return data?.padStart(8, "0");
  }
  onImageError(event: any) {
    event.target.src = '/assets/images/mobile/product/1.png';
  }

  handleClick(item: any) {
    // this.router.navigate([`/sale/product-detail-order`, item.ID_PRODUCT], { state: { item } });
    this.item = item;
    this.isShowDetailProduct = true;
  }

  onHide($event: any) {
    this.onClose.emit();
  }
  onHideDetail($event: any) {
    this.isShowDetailProduct = false;
  }


  showModalPincode(shopId: string) {
    var pinCodeStorage = CusStorageManager.getFromLocalStorage("cod");

    if ((pinCodeStorage == "" || pinCodeStorage == undefined || pinCodeStorage == null)) {
      this.popupPincode.open();
      return;
    }
    this.subPinCd(shopId);
  }

  subPinCd(shopId: string) {
    var pinCodeStorage = CusStorageManager.getFromLocalStorage("cod");
    var pincode = JSON.parse(pinCodeStorage!) ?? this.pinCode;

    const req: OrderCreateReq = {
      req: {
        isPrint: false,
        totalPaid: 0,
        pinCode: pincode,
        shop_Id: shopId
      },
      onSuccess: (errorMessage: any) => {
        this.messageService.add({
          severity: errorMessage[0].severity,
          summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
          detail: errorMessage[0].detail,
          life: notiTime
        });

        CusStorageManager.saveToLocalStorage("cod", pincode);
        this.isVisible = false;
        this.popupPincode.closeModal();
        this.onSearchData.emit();
        this.onClose.emit();

        //call onsearch order here 


      },
      onFail: (errorMessage: any) => {
        this.messageService.add({
          severity: errorMessage[0].severity,
          summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
          detail: errorMessage[0].isErrorIntrust ? errorMessage[0].detail.replace(/INTRUST/g, "") : errorMessage[0].detail,
          life: notiTime
        });
        // this.confirmModal.closeModal();
        this.popupPincode.closeModal();
        CusStorageManager.removeFromLocalStorage("cod");
      }
    }
    this.createOrderStore.signXmlDetail(req);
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

  showPopup(item: any) {
    this.handlePdf(item);
  }

  onClosePrintPopup() {
    this.isVisiblePrintPopup = false;
  }

  focusInput() {
    setTimeout(() => {
      $(this.inputEl.nativeElement).focus();
    }, 0);
  }

  changePinCode($event: any) {
    this.pinCode = $event;
  }
}
