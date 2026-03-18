import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { AmDialogComponent, TableConfig } from '@hello_nam/ui-sdk';
import { AsyncPipe, DatePipe, NgIf } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { Observable } from 'rxjs';
import { AmTableComponent_,  } from '@shared/components/table/am-table/am-table.component';
import { OrderCreateReq, PrintPdfReq } from 'app/core/models/request/sale/create-order-request';
import { billTypes } from 'app/core/constant/constant';
import { MessageService } from 'primeng/api';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { AuthService } from 'app/core/services/api/auth.service';
import { ToastModule } from 'primeng/toast';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AuthStore } from 'app/core/stores/auth.store';
import { FormatCurrencyPipe } from 'app/core/pipes/format-currency.pipe';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { OrderDetailMobileComponent } from '../../../order-detail/mobile/order-detail-mobile/order-detail-mobile.component';
import { OrderStore } from 'app/core/stores/sale.store';
import { InvoiceService } from 'app/core/services/api/invoice.service';
import { BillService } from 'app/core/services/api/bill.service';
import { SignalRService } from 'app/core/services/features/bill/bill.service';
import { CusStorageManager } from 'app/core/services/storage.service';
import { getKeyStorage, notiTime } from '@shared/utils/utils';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputIconModule } from 'primeng/inputicon';
import { FormsModule } from '@angular/forms';
import { IconFieldModule } from 'primeng/iconfield';
import { InputTextModule } from 'primeng/inputtext';
import { PrintPopupComponent } from '../print-popup/print-popup.component';


@UntilDestroy()
@Component({
  selector: 'app-order-detail',
  imports: [AmDialogComponent, ButtonModule,
    CardModule,
    TableModule,
    NgIf,
    ButtonModule,
    AsyncPipe,
    DatePipe,
    FormatCurrencyPipe,
    ConfirmModalComponent,
    ToastModule,
    AmButtonComponent,
    AmTableComponent_,
    OrderDetailMobileComponent,
    FloatLabelModule,
    InputIconModule,
    InputTextModule,
    FormsModule
    , IconFieldModule,
    PrintPopupComponent


  ],

  templateUrl: './order-detail.component.html',
  styleUrl: './order-detail.component.css'
})
export class OrderDetailComponent {
  @Input() headerTitle: string = "Chi tiết hóa đơn";
  @Input() isVisible: boolean = false;

  @Output() onClose = new EventEmitter<void>();
  @Output() onSearchData = new EventEmitter<void>();

  dialogStyle = {
    // width: '90%'
    width: '90rem'

  }

  dialogStylePincode = {
    // width: '90%'
    width: '17rem'

  }
  pinCode: any = "";

  isHDK: boolean = false;
  dataKeyGaimVm$: Observable<any>;
  dataVm$: Observable<any>;
  totalQuantity!: string;
  totalProduct: string = "0";
  inputType: any = 'password';
  showPassword: boolean = true;
  fns: any = {
    isSeePdfHddt: true,
    isPrintBill: true,
  }

  routes = {
    isSeePdfHddt: '/sale/printpdf',
    isPrintBill: '/bill/print',
  };
  isMobile: boolean = window.innerWidth <= 768;
  isVisiblePrintPopup: boolean = false;


  columns = [
    { id: 0, title: 'Mã hàng', isShow: true, field: 'MA', className: 'cell-mahang' },
    { id: 1, title: 'Tên hàng', isShow: true, field: 'TEN', className: 'cell-tensp' },
    { id: 2, title: 'ĐVT', isShow: true, field: 'DV_TINH', fieldDVTQd: CusStorageManager.getFromSessionStorage("isQd") == '1'? 'TEN_DV_TINH_QD':"DV_TINH", className: 'cell-dvt', type: 'QD', isText: true },
    { id: 2, title: 'Số lượng', isShow: true, field: 'SO_LUONG', fieldDVTQd: CusStorageManager.getFromSessionStorage("isQd") == '1'?'SO_LUONG_QD':"SO_LUONG", className: 'cell-soluong', type: 'QD', },
    { id: 3, title: 'Đơn giá', isShow: true, field: 'DON_GIA', type: 'money', className: 'cell-total' },
    { id: 4, title: 'Giảm giá', isShow: true, field: 'TIEN_GGIASP', type: 'money', className: 'cell-gg' },
    { id: 6, title: 'Thành tiền', isShow: true, field: 'THANH_TIEN', type: 'money', className: 'cell-totalamount' },
    { id: 8, title: 'VAT', isShow: true, field: 'THUE_VATSP', className: 'cell-vatdetail' },
    { id: 9, title: 'Giảm thuế', isShow: JSON.parse(CusStorageManager.getFromLocalStorage(getKeyStorage()?.mauHd!)!) == "1" ? false : true ? true : false, field: 'TIEN_GIAMTHUE', className: 'cell-tinhchat', type: 'money' },
    { id: 7, title: 'Tính chất', isShow: true, field: 'TINH_CHAT', className: 'cell-tinhchat', type: 'tinhchat' },
    { id: 10, title: 'Dịch vụ', isShow: true, field: 'HANGHOA_DICHVU', className: 'cell-dv', type: 'checkbox' },
  ]

  orders = [
    { orderId: 1, tenHang: 'Sữa', soLuong: 1, gia: 300000, giamGia: 0, giaBan: 900000, total: 1000000 },
    { orderId: 2, tenHang: 'Rau cải', soLuong: 1, gia: 300000, giamGia: 0, giaBan: 900000, total: 1000000 },
    { orderId: 3, tenHang: 'Sữa chua', soLuong: 1, gia: 300000, giamGia: 0, giaBan: 900000, total: 1000000 },
  ]

  tableConfig: TableConfig = {
    isSortIconColumn: false,
    isCheckbox: false,
    columns: this.columns,
  };

  id: string = "";
  @ViewChild('input', { static: false }) inputEl!: ElementRef;
  @ViewChild('popupPincode') popupPincode!: ConfirmModalComponent;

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
    private authStore: AuthStore,
    private createOrderStore: CreateOrderStore

  ) {
    this.authStore.setTimeout("order");

    this.dataVm$ = this.orderStore.dataOrderVm$
    this.dataKeyGaimVm$ = this.keyGaimStore.dataKeygaimVm$;
    this.fns = this.authService.checkPermissions(this.routes);
    this.isHDK = JSON.parse(CusStorageManager.getFromLocalStorage(getKeyStorage()?.mauHd!)!) == "1" ? false : true;
  }


  ngOnInit(): void {
    this.getTotalQuantity();
    this.signalRService.startConnection();
    this.keyGaimStore.getConfigPhienBan("PHIENBAN");
    // this.keyGaimStore.getSudungIntrust("CKS_REMOTE_USER");

    this.orderStore.getOrder$.pipe(untilDestroyed(this)).subscribe(item => {
      this.id = item?.SHOP_ID;
    })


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
    this.orderStore.getDetailOrder(this?.id);
  }

  showPopupPrint() {
    this.handlePrinter();
    this.isVisiblePrintPopup = true;
  }

  showPopupPdf() {
    this.handlePdf();
  }

  handlePdf() {
    // const req: PrintPdfRequest = {
    //   id: this.id,
    //   inchuyendoi: false,
    //   type: "PDF",
    //   removeInvoice: "0"
    // }
    const req: PrintPdfReq = {
      req: {
        id: this.id,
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

  appendPadZero(data: string) {
    return data?.padStart(8, "0");
  }

  onHide($event: any) {
    this.onClose.emit();
  }
  closeModal() {
    this.isVisible = !this.isVisible;
  }

  showModalPincode(shopId: string) {
    var pinCodeStorage = CusStorageManager.getFromLocalStorage("cod");

    if ((pinCodeStorage == "" || pinCodeStorage == undefined || pinCodeStorage == null)) {
      this.pinCode = null;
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
        this.onSearchData.emit();
        this.messageService.add({
          severity: errorMessage[0].severity,
          summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
          detail: errorMessage[0].detail,
          life: notiTime
        });

        CusStorageManager.saveToLocalStorage("cod", pincode);
        this.isVisible = false;
        this.popupPincode.closeModal();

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

  focusInput() {
    setTimeout(() => {
      $(this.inputEl.nativeElement).focus();
    }, 0);
  }

  onClosePrintPopup() {
    this.isVisiblePrintPopup = false;
  }
  changePinCode($event: any) {
    this.pinCode = $event;
  }
}
