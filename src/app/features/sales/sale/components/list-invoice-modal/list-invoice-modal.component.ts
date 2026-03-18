import { AsyncPipe, DatePipe, NgIf } from '@angular/common';
import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AmButtonComponent, TableConfig } from '@hello_nam/ui-sdk';
import { AmDatepickerComponent } from '@hello_nam/ui-sdk';
import { AmDialogComponent } from '@hello_nam/ui-sdk';
import { AmPaginationComponent } from '@hello_nam/ui-sdk';
import { AmSelectComponent } from '@hello_nam/ui-sdk';
import { AmTableComponent_ } from '@shared/components/table/am-table/am-table.component';
import { formatDateYYYYmmDD, generateYears } from '@shared/utils/utils';
import { SearchInvoiceListRequest } from 'app/core/models/request/sale/invoicevat3331/search-invoice-request';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { InvoiceVatStore } from 'app/core/stores/invoice-vat3331.store';
import { TKStore } from 'app/core/stores/tk.store';
import { ToastrService } from 'ngx-toastr';
import { PaginatorState } from 'primeng/paginator';
import { firstValueFrom, Observable } from 'rxjs';

@UntilDestroy()
@Component({
  selector: 'app-list-invoice-modal',
  imports: [
    NgIf,
    AmDialogComponent,
    AmTableComponent_,
    AmSelectComponent,
    AmDatepickerComponent,
    AsyncPipe,
    AmButtonComponent, AmPaginationComponent,
  ],
  templateUrl: './list-invoice-modal.component.html',
  styleUrl: './list-invoice-modal.component.css',
  providers: [DatePipe]

})
export class ListInvoiceModalComponent implements OnInit {
  dataVm$: Observable<any>;
  @ViewChild('pg') paginator!: AmPaginationComponent;

  @Output() onSubmit = new EventEmitter<boolean>();
  @Output() onSetOption = new EventEmitter<boolean>();
  years: any[] = [
    // { id: 1, name: '2022', value: '2022' },
    // { id: 2, name: '2023', value: '2023' },
    // { id: 3, name: '2024', value: '2024' },
    // { id: 4, name: '2025', value: '2025' },
  ];
  year: any;
  first: any = 0;
  rows: any = 10;
  pageSize = 10;
  page: number = 1;

  quarters: any[] = [
    { id: 1, name: 'I', value: '1' },
    { id: 2, name: 'II', value: '2' },
    { id: 3, name: 'III', value: '3' },
    { id: 4, name: 'IV', value: '4' },
  ];
  quarter: any;
  defaultYear: any;
  defaultQuarter: any = "";
  dialogStyle = {
    width: '95%'
  }
  columns: any = [

  ]
  invoiceList: any;
  isVisible: boolean = false;
  selectedItems: any = null;

  tableConfig: TableConfig = {

  };
  defaultStartDate: null | string = "1";
  defaultEndDate: null | string = "1";

  months = [
    { id: 0, name: 'All', value: 0 },
    { id: 1, name: '1', value: 1 },
    { id: 2, name: '2', value: 2 },
    { id: 3, name: '3', value: 3 },
    { id: 4, name: '4', value: 4 },
    { id: 5, name: '5', value: 5 },
    { id: 6, name: '6', value: 6 },
    { id: 7, name: '7', value: 7 },
    { id: 8, name: '8', value: 8 },
    { id: 9, name: '9', value: 9 },
    { id: 10, name: '10', value: 10 },
    { id: 11, name: '11', value: 11 },
    { id: 12, name: '12', value: 12 },
  ]
  month: any;

  defaultMonth: any;

  fromDate: any;
  toDate: any;

  fromMoth: any;
  toMonth: any;

  invoiceType: string = "";

  headerTitle: string = "Danh sách hóa đơn điều chỉnh";
  isSubmit: boolean = false;
  constructor(private invoiceVatStore: InvoiceVatStore, private datePipe: DatePipe, private toastr: ToastrService, private createOrderStore: CreateOrderStore, private tkStore: TKStore) {
    this.dataVm$ = this.invoiceVatStore.invoiceVatVm$;

  }

  ngOnInit(): void {
    this.tableConfig = {
      isSortIconColumn: false,
      isCheckbox: true,
      columns: this.loadColumnsToStorage(),
      isCaption: true,
      selectMode: 'single'
    }

    this.tkStore.getFinanceYears();
    this.tkStore.data$.pipe(untilDestroyed(this)).subscribe(item => {
      this.years = generateYears(item);
    })

  }

  closeModal(event?: any) {
    if (!this.isSubmit) {
      this.onSetOption.emit();
    }
    this.isVisible = false;
    this.invoiceVatStore.setInvoiceList(null);
    this.selectedItems = null;

    // this.defaultQuarter = "2";
    this.defaultYear = "2"
    this.defaultMonth = "2";
    this.defaultQuarter = this.quarters[1];
    this.defaultEndDate = "2";
    this.defaultStartDate = "2";
  }

  open($event: any) {
    this.isVisible = true;
    this.invoiceType = $event;
    this.isSubmit = false;
    this.selectedItems = [];
    if (this.invoiceType == "DC") {
      this.headerTitle = "Danh sách hóa đơn điều chỉnh";
    } else if (this.invoiceType == "TT") {
      this.headerTitle = "Danh sách hóa đơn thay thế";
    }
    this.getCurrentData();
  }

  loadColumnsToStorage() {
    const defaultColumns = [
      { id: 1, title: 'Mẫu', isShow: true, className: 'cell-mau', field: 'MAUFULLHD' },
      { id: 2, title: 'Ký hiệu', isShow: true, className: 'cell-mau-kyhieu', field: 'KY_HIEU', type: "KYHIEU_HD" },
      { id: 4, title: 'Số', isShow: true, className: 'cell-so', field: 'SO_HD' },
      { id: 5, title: 'Ngày', isShow: true, className: 'cell-date-time', field: 'NGAY', type: 'date' },
      { id: 5, title: 'Tên đơn vị, người mua', isShow: true, className: 'cell-auto', field: 'TEN_VT' },
      { id: 6, title: 'MST', isShow: true, className: 'cell-mst', field: 'MST' },
      { id: 8, title: 'Doanh số', isShow: true, className: 'cell-total', field: 'TONG_TIEN', type: 'money' },
      { id: 8, title: 'Trạng thái HĐ', isShow: true, className: 'cell-tthd', field: 'TRANGTHAI_HD', type: 'tthd' },
      // { id: 9, title: 'TCT nhận', isShow: true, className: 'cell-kyhieu', field: 'TCT', type: 'tct_modal' },
      // { id: 10, title: 'Ghi chú', isShow: true, className: 'cell-auto', field: 'GHICHU', },
    ];


    return defaultColumns;
  }

  getSelectedRows(rows: any) {
    this.selectedItems = rows;
  }

  onChange($event: any, type: string) {
    if (type == 'year') {
      this.year = $event.value;
    } else if (type == 'fromMonth') {
      this.fromMoth = $event.value;
      this.defaultStartDate = $event.value;
      this.defaultEndDate = $event.value;
      this.defaultQuarter = $event.value;
      this.fromDate = null,
        this.toDate = null;
      this.quarter = null;
    }
    else if (type == 'toMonth') {
      this.toMonth = $event.value;
      this.defaultStartDate = $event.value;
      this.defaultEndDate = $event.value;
      this.defaultQuarter = $event.value;
      this.fromDate = null,
        this.toDate = null;
      this.quarter = null;
    }
    else if (type == "quarter") {
      this.quarter = $event.value;
      this.defaultStartDate = $event.value;
      this.defaultEndDate = $event.value;
      this.defaultMonth = $event.value;
      this.fromDate = null,
        this.toDate = null;
      this.fromMoth = null;
      this.toMonth = null;
    }
  }

  doFilter() {
    this.page = 1;
    this.getInvoiceList();
    if (this.paginator != null) {
      this.paginator.goFirstPage();
    }
  }

  getInvoiceList() {
    const req: SearchInvoiceListRequest = {
      PageNumber: this.page,
      PageSize: this.pageSize,
      Keyword: "",
      SortBy: "",
      SortDir: "",
      Status: "",

      Year: this.year,
      Quarter: this.quarter,
      FromMonth: this.fromMoth ?? 0,
      ToMonth: this.toMonth ?? 0,
      FromDate: this.fromDate ?? "",
      ToDate: this.toDate ?? "",
      Type: this.invoiceType
    }

    this.invoiceVatStore.getInvoiceHDDCTTList(req);
  }


  endDateChange(event: any) {
    this.defaultMonth = event;
    this.defaultQuarter = event;
    this.fromMoth = null;
    this.toMonth = null;
    this.quarter = null;
    this.toDate = this.convertDateFormat(event);
  }

  startDateChange(event: any) {
    this.defaultMonth = event;
    this.defaultQuarter = event;
    this.fromMoth = null;
    this.toMonth = null;
    this.quarter = null;
    this.fromDate = this.convertDateFormat(event);
  }


  onPageChange(paginatorState: PaginatorState): void {
    this.page = paginatorState.page! + 1 || 1;
    this.pageSize = paginatorState.rows || 10;
    this.getInvoiceList();
  }

  convertDateFormat(date: string) {
    const formattedDate = this.datePipe.transform(date, 'yyyy-MM-dd');
    return formattedDate;
  }


  async onSelectInvoice() {
    if (this.selectedItems?.length <= 0) {
      return;
    }

    //thực hiện lấy invoice root id
    const invoice = this.selectedItems[0];
    const rootId = invoice?.ID;

    let note = ""

    if (this.invoiceType == "DC") {
      note = `Điều chỉnh cho hóa đơn: Mẫu số ${invoice?.MAUFULLHD}, ký hiệu ${invoice?.KYHIEU_HD}, số hóa đơn ${invoice?.SO_HD}, ngày ${formatDateYYYYmmDD(new Date(invoice.NGAY), 'dd-MM-yyyy')}`
    } else if (this.invoiceType == "TT") {
      note = `Thay thế cho hóa đơn: Mẫu số ${invoice?.MAUFULLHD}, ký hiệu ${invoice?.KYHIEU_HD}, số hóa đơn ${invoice?.SO_HD}, ngày ${formatDateYYYYmmDD(new Date(invoice.NGAY), 'dd-MM-yyyy')}`
    }

    //THỰC HIỆN KIỂM TRA XEM KHÁCH HÀNG CÓ GIỐNG NHAU KHÔNG

    //NẾU CHƯA CHỌN KHÁCH HÀNG THÌ BÁO LỖI

    //NẾU CHỌN KHÁC BÁO LỖI
    var cus = await firstValueFrom(this.createOrderStore.getCustomer$);

    if (cus) {
      if (invoice?.MA_VT != cus?.NHOM + cus?.MA_VT) {
        this.toastr.error('Thông tin khách hàng khác nhau');
        return;
      }
    } else {
      this.toastr.error('Thông tin khách hàng khác nhau');

      return;
    }

    //thực hiện tạo ghi chú rồi gán vào ghi chú hóa đơn
    this.createOrderStore.updateCartField({ key: 'invoiceType', value: this.invoiceType });
    this.createOrderStore.updateCartField({ key: 'rootInvoiceId', value: rootId });
    this.createOrderStore.updateCartField({ key: 'note', value: note });
    this.createOrderStore.updateCartField({ key: 'rootInvoice', value: invoice });

    this.createOrderStore.getCurrentCart();
    this.isSubmit = true;
    //rồi đóng popup lại á
    this.closeModal();


    this.invoiceVatStore.setInvoiceList(null);
  }

  getCurrentData() {
    //get the current year and month 
    //then set the default year and month
    //then call the getInvoiceList method
    this.resetAllFilter();

    const currentDate = new Date();
    this.defaultYear = this.years.find(item => item.value == currentDate.getFullYear());
    this.defaultMonth = this.months.find(item => item.value == currentDate.getMonth() + 1);

    this.year = this.defaultYear.value;
    this.fromMoth = this.defaultMonth.value;
    this.toMonth = this.defaultMonth.value;



    this.page = 1;
    this.pageSize = 10;

    this.getInvoiceList();

  }

  resetAllFilter() {
    this.defaultYear = {};
    this.defaultStartDate = "any";
    this.defaultEndDate = "any";
    this.defaultQuarter = "any";

    this.page = 1;
    this.pageSize = 10;
  }
}
