import { AsyncPipe, DatePipe, DecimalPipe, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { Observable } from 'rxjs';
import { FormatCurrencyPipe } from '../../../../core/pipes/format-currency.pipe';
import { OrderStore } from '../../../../core/stores/sale.store';
import { InvoiceService } from '../../../../core/services/api/invoice.service';
import { BillService } from '../../../../core/services/api/bill.service';
import { SignalRService } from '../../../../core/services/features/bill/bill.service';
import { AmButtonComponent, TableConfig } from '@hello_nam/ui-sdk';
import { AmTableComponent_ } from '@shared/components/table/am-table/am-table.component';
import { PrintPdfReq } from 'app/core/models/request/sale/create-order-request';
import { billTypes } from 'app/core/constant/constant';
import { MessageService } from 'primeng/api';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { AuthService } from 'app/core/services/api/auth.service';
import { ToastModule } from 'primeng/toast';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { OrderDetailMobileComponent } from "./mobile/order-detail-mobile/order-detail-mobile.component";
import { AuthStore } from 'app/core/stores/auth.store';
import { notiTime } from '@shared/utils/utils';


@UntilDestroy()
@Component({
  selector: 'app-order-detail',
  imports: [
    ButtonModule,
    RouterLink,
    CardModule,
    TableModule,
    NgIf,
    ButtonModule,
    AsyncPipe,
    DatePipe,
    FormatCurrencyPipe,
    ToastModule,
    AmButtonComponent,
    AmTableComponent_,
    OrderDetailMobileComponent,
  ],
  templateUrl: './order-detail.component.html',
  providers: [DecimalPipe],

})
export class OrderDetailComponent implements OnInit {
  dataKeyGaimVm$: Observable<any>;
  dataVm$: Observable<any>;
  totalQuantity!: string;
  totalProduct: string = "0";

  fns: any = {
    isSeePdfHddt: true,
    isPrintBill: true,
  }

  routes = {
    isSeePdfHddt: '/sale/printpdf',
    isPrintBill: '/bill/print',
  };
  isMobile: boolean = window.innerWidth <= 768;
  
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
    private authStore:AuthStore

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


  ngOnInit(): void {
    this.get();
    this.getTotalQuantity();
    this.signalRService.startConnection();
    this.keyGaimStore.getConfigPhienBan("PHIENBAN");

  }

  get() {
    const id = this.activeRoute.snapshot.params["id"];
    this.id = id;
    this.orderStore.getDetailOrder(id);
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
}
