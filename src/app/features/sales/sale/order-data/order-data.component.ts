import { ChangeDetectionStrategy, Component, HostListener, inject, Inject, ViewChild } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { TableModule } from 'primeng/table';
import { Router, RouterLink } from '@angular/router';
import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { CheckboxModule } from 'primeng/checkbox';
import { firstValueFrom, Observable } from 'rxjs';
import { OrderSearchDataComponent } from "../components/order-search-data/order-search-data.component";
import { DialogModule } from 'primeng/dialog';
import { LoadingService } from '../../../../core/services/loading.service';
import { DeleteOrderEffectParams, OrderStore } from '../../../../core/stores/sale.store';
import { SearchOrderExcelRequest, SearchOrderRequest } from '../../../../core/models/request/sale/search-order-request';
import { AmButtonComponent, TableConfig } from '@hello_nam/ui-sdk';
import { AmTableComponent_ } from '@shared/components/table/am-table/am-table.component';
import { AmPaginationComponent } from '@hello_nam/ui-sdk';
import { FormsModule } from '@angular/forms';
import { AmCustomMenuComponent } from '@hello_nam/ui-sdk';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { checkScreenSize, downloadPdf, formatDateddmmyyy, getKeyStorage, loadColumnsToStorage, notiTime } from '@shared/utils/utils';
import { AmCardComponent } from '@hello_nam/ui-sdk';
import { environment } from 'environments/enviroment';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { BreadcrumbComponent_ } from '@shared/components/breadcrumb/breadcrumb.component';
import { AuthService } from 'app/core/services/api/auth.service';
import { TooltipModule } from 'primeng/tooltip';
import { OrderDataFilterMobileComponent } from './mobile/order-data-filter-mobile/order-data-filter-mobile.component';
import { OrderDataMobileComponent } from './mobile/order-data-mobile/order-data-mobile.component';
import { AuthStore } from 'app/core/stores/auth.store';
import { PrintPdfReq, SignOrderRequest } from 'app/core/models/request/sale/create-order-request';
import { ToastrService } from 'ngx-toastr';
import { OrderDetailComponent } from './components/order-detail/order-detail.component';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { CusStorageManager } from 'app/core/services/storage.service';
import { PrintPopupComponent } from './components/print-popup/print-popup.component';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';
declare var $: any;
import { saveAs } from 'file-saver';
import * as ExcelJS from 'exceljs';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { UnitStore } from 'app/core/stores/unit.store';
import { MobileStorage } from 'app/core/services/storage/mobile.service';


@Component({
  selector: 'app-order-data',
  imports: [CardModule,
    TableModule,
    ButtonModule,
    PaginatorModule,
    RouterLink,
    CheckboxModule,
    NgIf,
    OrderDataMobileComponent,
    DialogModule,
    AmButtonComponent,
    AsyncPipe,
    AmTableComponent_,
    OrderSearchDataComponent,
    AmPaginationComponent,
    NgFor,
    FormsModule,
    AmCustomMenuComponent,
    ToastModule,
    AmCardComponent,
    ConfirmModalComponent,
    BreadcrumbComponent_,
    TooltipModule,
    OrderDataFilterMobileComponent,
    OrderDetailComponent,
    NgxExtendedPdfViewerModule,
    PrintPopupComponent
  ],
  templateUrl: './order-data.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush

})
@UntilDestroy()
export class OrderDataComponent {
  @ViewChild('confirmModal') confirmModal!: ConfirmModalComponent;
  @ViewChild('confirmModalPhatHanh') confirmModalPhatHanh!: ConfirmModalComponent;
  @ViewChild('pg') paginator!: AmPaginationComponent;

  dataOrderVm$: Observable<any>;
  dataKeygaimVm$: Observable<any>;
  page = 1;
  pageSize = 10;
  formSearchValue: any;
  fromDate: any;
  toDate: any;
  year: any;
  month: any;
  status: any = '1';
  filterByType: any;
  first: any = 0;
  rows: any = 10;
  selectedItems: any[] = [];
  itemToDelete: any;
  userId: string = "";
  years = [
    { id: 1, name: '2025', value: 2025 }
  ];

  columns: any = [

  ]
  authService = inject(AuthService);

  check: boolean = true;


  orders = [

  ]

  visible: boolean = false;

  tableConfig: TableConfig = {

  };

  isMobile: boolean = false;

  //order search mobile
  isShowSearchModal: boolean = false;
  defaultColumns = [
    { id: 1, title: 'Ngày hóa đơn', isShow: true, className: 'cell-date-time pl-[2px] pr-[2px]', field: 'NGAY', type: 'date', },
    { id: 2, title: 'Ký hiệu', isShow: false, className: 'cell-mau-kyhieu', field: 'MAUFULLHD', type: "KYHIEU_HD" },
    { id: 4, title: 'Số hóa đơn', isShow: true, className: 'cell-so pl-[2px] pr-[2px]', field: 'SO_HD', type: 'soHd' },
    { id: 5, title: 'Tên khách hàng', isShow: true, className: 'cell-autohd', field: 'TEN_VT', },
    { id: 6, title: 'MST', isShow: true, className: 'cell-mst', field: 'MST' },
    { id: 7, title: 'Số điện thoại', isShow: false, className: 'cell-phone', field: 'TEL' },
    { id: 8, title: 'Số CCCD', isShow: false, className: 'cell-socccd', field: 'SO_CCCD' },
    { id: 9, title: 'Địa chỉ', isShow: false, className: 'cell-diachi', field: 'DIA_CHI' },
    { id: 10, title: 'Ghi chú', isShow: false, className: 'cell-ghichu', field: 'GHICHU' },
    { id: 11, title: 'Tiền hàng', isShow: true, className: 'cell-total', field: 'TIEN_HANG', type: 'money' },
    { id: 12, title: 'Giảm giá', isShow: false, className: 'cell-gg', field: 'TIEN_GGIA', type: 'money' },
    { id: 13, title: 'Tiền CK', isShow: false, className: 'cell-ck', field: 'CHIET_KHAU', type: 'money' },
    { id: 14, title: 'Tiền VAT', isShow: true, className: 'cell-vat', field: 'THUE_VAT', type: 'money' },
    { id: 15, title: 'Tổng tiền', isShow: true, className: 'cell-totalamount', field: 'TONG_TIEN', type: 'money' },
    { id: 16, title: 'Tiền mặt', isShow: false, className: 'cell-total', field: 'TIEN_MAT', type: 'money' },
    { id: 17, title: 'Tiền công nợ', isShow: false, className: 'cell-total', field: 'TIEN_CNO', type: 'money' },
    { id: 18, title: 'Tiền NH', isShow: false, className: 'cell-total', field: 'TIEN_CARD', type: 'money' },
    { id: 19, title: 'MCQT', isShow: false, className: 'cell-mcct', field: 'MA_CQT' },
    { id: 20, title: 'CQT', isShow: CusStorageManager.getFromSessionStorage("isUsedMTT") == "1" ? true : false, className: 'cell-80', field: 'TCT', type: 'checkbox' },
    { id: 21, title: 'Khóa sổ', isShow: CusStorageManager.getFromSessionStorage("isUsedMTT") == "1" ? true : false, className: 'cell-80', field: 'KHOA_SO', type: 'checkbox' },
    { id: 22, title: 'Trạng thái', isShow: true, className: 'cell-tthai', field: 'TRANGTHAI_HD', type: 'tthd' },
    { id: 23, title: 'Username', isShow: false, className: 'cell-phone', field: 'USER_NAME' },
  ];

  isVisiblePrintPopup: boolean = false;
  fns: any = {
    isSearch: true,
    isCreate: true,
    isDetail: true,
    isDelete: true,
    isPrintPdf: true
  }

  routes = {
    isSearch: '/sale',
    isCreate: '/sale/create',
    isDetail: '/sale/detail/:id',
    isDelete: '/sale/delete',
    isPrintPdf: '/sale/printpdf'
  };

  isVisibleDetail: boolean = false;
  contentPhatHanhConfirm = "";
  constructor(
    private orderStore: OrderStore,
    private router: Router,
    private messageService: MessageService,
    @Inject(LoadingService) private loadingService: LoadingService,
    private authStore: AuthStore,
    private toast: ToastrService,
    private keyGaimStore: KeygaimStore,
    private unitStore: UnitStore,
        protected mobileStorage: MobileStorage,
    

  ) {
    this.authStore.setTimeout("order");

    this.dataOrderVm$ = this.orderStore.dataOrderVm$;
    this.fns = this.authService.checkPermissions(this.routes);
    this.dataKeygaimVm$ = this.keyGaimStore.dataKeygaimVm$;
    this.keyGaimStore.getSudungIntrust("CKS_REMOTE_USER");
    this.keyGaimStore.getConfigPhienBan("PHIENBAN");
    this.keyGaimStore.getConfigMtt("SUDUNG_MAYTT");
    this.keyGaimStore.getConfigDvtQd("DVT_QUYDOI");
    this.keyGaimStore.getSudungHsmMobi("TVAN_CKS_HSM_MOBI");
    this.unitStore.getDetailUnit();
    CusStorageManager.removeFromLocalStorage("cod");

  }

  async ngOnInit() {

    this.isMobile = checkScreenSize();

    this.getCurrentYearAndMonth();
    this.getFullYear();
    this.getOrderList();
    this.columns = this.loadColumnsToStorage();
    this.tableConfig = {
      isSortIconColumn: false,
      isCheckbox: true,
      columns: this.columns,
      isCaption: true,
      isShowIcon: true,
      isShowSearchFilterPerCol:false
    }

    this.loadScripts();
    await this.mobileStorage.remove("cod");
  }

  getOrderList() {
    this.loadingService.show();
    const orderRequest: SearchOrderRequest = {
      PageNumber: this.page,
      PageSize: this.pageSize,
      Keyword: this.formSearchValue ?? "",
      SortBy: "",
      SortDir: "",
      Status: "",
      fromDate: this.fromDate ?? "",
      toDate: this.toDate ?? "",
      year: this.year,
      month: this.month == "" ? 0 : this.month,
      OrderStatus: this.status ?? "1",
      accountId: this.userId,
      FilterByType: this.filterByType,
      isTemp: false,
      IsProductAndCustomer: false
    }


    this.orderStore.getOrderList(orderRequest);
    this.loadingService.hide();
  }

  onPageChange(paginatorState: PaginatorState): void {
    this.page = paginatorState.page! + 1 || 1;
    this.pageSize = paginatorState.rows || 10;
    this.getOrderList();
  }

  doFilter(event: any) {
    this.page = 1;
    this.pageSize = 10;
    if (this.paginator != null) {
      this.paginator.goFirstPage();
    }

    this.formSearchValue = event.searchText;
    this.fromDate = event.startDate;
    this.toDate = event.endDate;
    this.year = event.year ?? this.year;
    this.month = event.month ?? this.month;
    this.filterByType = event.filterByType;
    this.userId = event.userId;
    this.status = event.status;
    this.getOrderList();
    this.contentPhatHanhConfirm = `Bạn có chắc chắn muốn ký số phát hành các hóa đơn ngày ${this.formatDate(this.fromDate)} này không?`
  }

  goToDetail(item: any) {
    void this.router.navigate(['sale', 'detail', item?.SHOP_ID]);
  }

  onShowModal(item: any) {
    this.itemToDelete = item;
    this.visible = !this.visible;
    this.confirmModal.open();
  }

  isSelected(order: any): boolean {
    return this.selectedItems?.some(o => o.SHOP_ID === order.SHOP_ID);
  }

  getSelectedRows(rows: any) {
    this.selectedItems = rows;
  }

  handleDeleteOrder() {
    const orderIds = [this.itemToDelete?.SHOP_ID];
    const req: DeleteOrderEffectParams = {
      orderIds: orderIds,
      onSuccess: () => {
        this.getOrderList();
        this.visible = !this.visible;
        this.messageService.add({
          severity: 'success',
          summary: 'Thông báo',
          detail: 'Hủy thành công',
          life: notiTime
        });
        this.selectedItems = this.selectedItems.filter(item => item.SHOP_ID != this.itemToDelete?.SHOP_ID);
        this.confirmModal.closeModal();
      },
      onError: (message: string) => {
        // this.getOrderList();
        this.visible = !this.visible;
        this.messageService.add({
          severity: 'error',
          summary: 'Hủy thất bại',
          detail: message,
          life: notiTime
        });
        this.selectedItems = this.selectedItems.filter(item => item.SHOP_ID !== this.itemToDelete?.SHOP_ID);
      }
    }
    this.orderStore.deleteOrder(req);
  }


  getCurrentYearAndMonth(): void {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1;
    this.year = year;
    this.month = month;
  }

  getFullYear() {
    this.orderStore.getYearsList();
  }

  loadColumnsToStorage() {
    var grade = getKeyStorage()?.grdSales;

    var currentColumns = loadColumnsToStorage(grade, this.defaultColumns);
    const count = currentColumns.filter(x => x.isShow === true).length;

    if (count > 9) {
      //thực hiện lấy item thứ key trong mảng 
      var khItem = currentColumns.find(x => x.id == 5);
      khItem.className = 'cell-kh';
    }
    return currentColumns;
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.isMobile = checkScreenSize();
  }


  onCheckboxChange(changedItem: any) {
    var grade = getKeyStorage()?.grdSales;
    const count = this.columns.filter((x: any) => x.isShow === true).length;

    if (count > 9) {
      //thực hiện lấy item thứ key trong mảng 
      var khItem = this.columns.find((x: any) => x.id == 5);
      khItem.className = 'cell-kh';
    }

    localStorage.setItem(`${grade}`, JSON.stringify(this.columns));

  }

  appendPadZero(data: string) {
    if (data == "") {
      return;
    }
    return data?.padStart(8, "0");
  }

  loadScripts() {
    const script = document.createElement('script');
    script.src = `${environment.hubConnection}/signalr/hubs`;
    script.onerror = () => console.error('Failed to load signalr hubs');
    document.body.appendChild(script);
  }

  showPopupFilter() {
    this.isShowSearchModal = !this.isShowSearchModal;
  }

  onCloseModalMobile() {
    this.isShowSearchModal = false;
  }

  onclick(item: any) {
    void this.router.navigate(['sale', 'detail', item?.SHOP_ID]);
  }

  showPopup(item: any) {
    this.handlePdf(item);
  }

  handlePdf(item: any) {

    const req: PrintPdfReq = {
      req: {
        id: item?.SHOP_ID,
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

      },
      onSuccess: (errorMessage: any) => {
        this.isVisiblePrintPopup = true;
        setTimeout(async () => {
          const toolbar = document.querySelector('#toolbarViewerRight') as HTMLElement;
          const btn = document.createElement('button');
          btn.classList.add('custom-download-btn');
          btn.style.height = '25px';
          btn.style.marginTop = '5px';
          btn.style.marginBottom = '5px';

          const icon = document.createElement('i');
          icon.classList.add('pi', 'pi-download');
          btn.appendChild(icon);

          const text = document.createElement('span');
          btn.appendChild(text);
          var baseUrl = await firstValueFrom(this.orderStore.getBase64Url$);
          btn.addEventListener('click', () => downloadPdf(baseUrl));

          toolbar.appendChild(btn);
        }, 1000)
      }
    }
    this.orderStore.printPdf(req);
  }

  onClosePrintPopup() {
    this.isVisiblePrintPopup = false;
  }

  async exportExcel(orderList: any) {
    var ROW_HEADER_TABLE = 5;
    let START_DATA_ROW = 6;
    var numberAmount: any = ['TIEN_HANG', 'TIEN_GGIA', 'CHIET_KHAU', 'THUE_VAT', 'TONG_TIEN', 'TIEN_MAT', 'TIEN_CNO', 'TIEN_CARD'];;
    var resultNumberAmount: any = [];
    var infor = await firstValueFrom(this.unitStore.info$);
    function getWidthByField(field: string) {
      switch (field) {
        case 'NGAY':
          return 16;
        case 'MAUFULLHD':
          return 8;
        case 'SO_HD':
          return 15;
        case 'TEN_VT':
          return 35;
        case 'MST':
          return 14;
        case 'TEL':
          return 16;
        case 'SO_CCCD':
          return 18;
        case 'DIA_CHI':
          return 30;
        case 'GHICHU':
          return 25;
        case 'TIEN_HANG':
          return 16;
        case 'TIEN_GGIA':
          return 14;
        case 'CHIET_KHAU':
          return 14;
        case 'THUE_VAT':
          return 14;
        case 'TONG_TIEN':
          return 16;
        case 'TIEN_MAT':
          return 16;
        case 'TIEN_CNO':
          return 18;
        case 'TIEN_CARD':
          return 16;
        case 'MA_CQT':
          return 15;
        case 'TCT':
          return 6;
        case 'KHOA_SO':
          return 12;
        case 'TRANGTHAI_HD':
          return 10;
        case 'USER_NAME':
          return 16;
        default:
          return 20;
      }
    }
    function getHeaderCell(): any {
      var resultHeaderTitle: any = [];
      var resultColumns: any = [];
      var grade = getKeyStorage()?.grdSales;
      const key = String(grade);
      const raw = CusStorageManager.getFromLocalStorage(key);

      if (raw) {
        const columnsData = JSON.parse(raw) as any[];
        for (let i = 0; i < columnsData.length; i++) {
          if (columnsData[i].isShow) {
            resultHeaderTitle.push(columnsData[i].title);
            if (columnsData[i].field && numberAmount.includes(columnsData[i].field)) {
              resultNumberAmount.push(columnsData[i].field);
            }
            resultColumns.push({
              key: columnsData[i].field,
              width: getWidthByField(columnsData[i].field),
            });
          }
        }
        return { resultHeaderTitle, resultColumns };
      }

      return [];
    }
    function textToDate(value: any): Date | null {
      if (!value || typeof value !== 'string') return null;
      if (!value.includes('T')) return null;

      const [date, time] = value.split('T');
      const [y, m, d] = date.split('-').map(Number);
      const [h, min, s] = time.split(':').map(Number);

      return new Date(y, m - 1, d, h, min, s || 0);
    }
    function formatDate(dateStr: any) {
      const [y, m, d] = dateStr.split('-');
      return `${d}-${m}-${y}`;
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Báo cáo');

    worksheet.views = [
      { showGridLines: false }
    ];

    const border: Partial<ExcelJS.Borders> = {
      top: { style: 'thin' as ExcelJS.BorderStyle, },
      left: { style: 'thin' as ExcelJS.BorderStyle },
      bottom: { style: 'thin' as ExcelJS.BorderStyle },
      right: { style: 'thin' as ExcelJS.BorderStyle }
    };


    var { resultHeaderTitle, resultColumns } = getHeaderCell();
    const endColLetter = worksheet.getColumn(resultHeaderTitle.length).letter;
    const endColNumber = worksheet.getColumn(resultHeaderTitle.length).number;

    //get A 1, 2
    const tenDonVi = worksheet.getCell('A1');
    tenDonVi.value = infor.Ten_dv;
    tenDonVi.font = { size: 12 };

    const diaChiDonVi = worksheet.getCell('A2');
    diaChiDonVi.value = infor?.Dia_chi + " " + infor?.QHuyen + " " + infor?.City;
    diaChiDonVi.font = { size: 12 };


    //A3
    const titleCell = worksheet.getCell('A3');
    titleCell.value = "QUẢN LÝ DỮ LIỆU HÓA ĐƠN";
    titleCell.font = { bold: true, size: 14 };
    titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
    worksheet.getRow(3).height = 30;
    worksheet.mergeCells('A3:' + endColLetter + '3');

    //A4
    const fromDayToDay = worksheet.getRow(4);
    if (this.month && this.fromDate == null) {

      fromDayToDay.values = [`Tháng = ${this.month == 0 ? 'ALL' : this.month}`];
    } else if (this.fromDate != "" && this.fromDate != null) {

      fromDayToDay.values = [`Từ ngày: ${formatDate(this.fromDate)} - Đến ngày: ${formatDate(this.toDate)}`]
    }
    else {
      fromDayToDay.values = [``];
    }
    fromDayToDay.font = { bold: true, size: 12 };
    fromDayToDay.alignment = { horizontal: 'center', vertical: 'middle' };
    worksheet.getRow(4).height = 15;
    worksheet.mergeCells('A4:' + endColLetter + '4');


    //A5
    const headerRow = worksheet.getRow(5);
    headerRow.values = resultHeaderTitle;
    headerRow.height = 25;
    headerRow.eachCell(cell => {
      cell.font = { bold: true };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFBFBFBF' }
      };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });

    worksheet.columns = resultColumns;
    worksheet.addRows(
      orderList
    );

    worksheet.columns.forEach(col => {
      const key = col.key as string;
      if (!key) return;

      const hasData = orderList.some((row: any) => row[key] !== undefined && row[key] !== null);

      if (col.key == "TCT" || col.key == "KHOA_SO" || col.key == "TRANGTHAI_HD") {
        col.hidden = true;
      }

      if (!hasData) {
        col.hidden = true;
      }
    });

    //định nghĩa luôn các cột tiền tổng loại bỏ nếu không có động

    const endDataRow = worksheet.lastRow!.number;

    const footerRow = worksheet.addRow({});
    var tienHangLetter = ""
    var tienCardColNumber = 0;
    var tienCnoColNumber = 0;
    var tienMatColNumber = 0;
    var tienTongTienColNumber = 0;
    footerRow.getCell(1).value = 'TỔNG SỐ: ' + orderList.length;
    footerRow.getCell(1).font = { bold: true }
    footerRow.font = { bold: true };
    for (let col = 1; col <= endColNumber; col++) {
      const cell = footerRow.getCell(col);

      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFBFBFBF' }
      };
    }

    if (!resultNumberAmount.includes("TIEN_HANG") || !resultNumberAmount.includes("TONG_TIEN")) {
      this.toast.error("Không thể xuất excel. Vui lòng hiển thị cột Tiền hàng và Tổng tiền để xuất excel.");
      return;
    }
    if (resultNumberAmount.length > 0) {
      resultNumberAmount.forEach((key: any) => {
        const col = worksheet.getColumn(key);
        if (key == "TIEN_HANG") {
          const prevColNumber = col.number - 1;

          if (prevColNumber >= 1) {
            tienHangLetter = worksheet.getColumn(prevColNumber).letter;
          }
        }
        if (key == "TIEN_CARD") {
          tienCardColNumber = col.number;
        }
        if (key == "TIEN_CNO") {
          tienCnoColNumber = col.number;
        }
        if (key == "TIEN_MAT") {
          tienMatColNumber = col.number;
        }
        if (key == "TONG_TIEN") {
          tienTongTienColNumber = col.number;
        }

        footerRow.getCell(col.number).value = {
          formula: `SUM(${col.letter}${START_DATA_ROW}:${col.letter}${endDataRow})`
        };
      });

      let startCol = 0;
      if (tienCardColNumber > 0) {
        startCol = tienCardColNumber + 1
      } else if (tienCnoColNumber > 0) {
        startCol = tienCnoColNumber + 1
      } else if (tienMatColNumber > 0) {
        startCol = tienMatColNumber + 1
      } else if (tienTongTienColNumber > 0) {
        startCol = tienTongTienColNumber + 1
      }
      const lastCol = worksheet.actualColumnCount;

      worksheet.mergeCells(
        `A${footerRow.number}:${tienHangLetter}${footerRow.number}`
      );

      if (startCol <= lastCol) {
        worksheet.mergeCells(
          footerRow.number,
          startCol,
          footerRow.number,
          lastCol
        );
      }
    }


    const lastRowNumber = worksheet.lastRow!.number;

    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber == ROW_HEADER_TABLE) {
        row.eachCell((cell, colNumber) => {
          cell.alignment = {
            horizontal: 'center',
            vertical: 'middle'
          };
        })
      }
      if (rowNumber > ROW_HEADER_TABLE) {
        const cell = row.getCell(1);
        if (cell && rowNumber != lastRowNumber) {
          const date = textToDate(cell.value);

          if (date) {
            cell.value = date;
            cell.numFmt = 'dd/mm/yyyy hh:mm';

          }
        }

        row.eachCell((cell, colNumber) => {
          if (colNumber != 1) {
            cell.numFmt = '#,##0';
          }
          cell.alignment = {
            wrapText: true,
            vertical: 'middle'
          };
          cell.border = border;
        });
      }
    });


    workbook.xlsx.writeBuffer().then(buffer => {
      saveAs(
        new Blob([buffer], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        }),
        'QL_Hoa_Don.xlsx'
      );
    });

  }

  async getDataToExport() {
    this.pageSize = 2000;
    const orderRequest: SearchOrderRequest = {
      PageNumber: this.page,
      PageSize: this.pageSize,
      Keyword: this.formSearchValue ?? "",
      SortBy: "",
      SortDir: "",
      Status: "",
      fromDate: this.fromDate ?? "",
      toDate: this.toDate ?? "",
      year: this.year,
      month: this.month == "" ? 0 : this.month,
      OrderStatus: this.status ?? "1",
      accountId: this.userId,
      FilterByType: this.filterByType,
      isTemp: false,
      IsProductAndCustomer: false
    }

    var request: SearchOrderExcelRequest = {
      req: orderRequest,
      callBack: async (data: any, totalRecord: any) => {
        if (data?.length > 0) {
          await this.exportExcel(data);
          if (totalRecord > this.page * this.pageSize) {
            this.page = this.page + 1;
            await this.getDataToExport();
          } else {
            this.pageSize = 10;
          }
        }
      }
    }
    this.orderStore.getOrderExcelList(request);
  }

  showDetail(item: any) {
    this.orderStore.getDetailOrder(item?.SHOP_ID);
    this.isVisibleDetail = true;
  }

  onCloseModalDetail() {
    this.isVisibleDetail = false;
  }

  get() {

  }

  confirm(type: any) {
    if (!this.isValidDateRange(this.fromDate, this.toDate)) {
      this.toast.error("Bạn chỉ được chọn từng ngày một.");
      return;
    }

    const request: SignOrderRequest = {
      req: {
        StartDate: this.fromDate,
        EndDate: this.toDate
      },
      onSuccess: (errorMessage: any) => {
        this.confirmModalPhatHanh.open();
      },
      onError: (errorMessage: any) => {
        // this.messageService.add({
        //   severity: 'error',
        //   summary: 'Thất bại',
        //   detail: errorMessage[0].detail??"Lỗi hệ thống",
        //   life: notiTime
        // });
      }
    }
    this.orderStore.checkPreSigning(request);

  }

  submitUsbToken() {
    //create a request
    const request: SignOrderRequest = {
      req: {
        StartDate: this.fromDate,
        EndDate: this.toDate
      },
      onSuccess: (errorMessage: any) => {

        this.getOrderList();
        this.confirmModalPhatHanh.closeModal();
      },
      onError: (errorMessage: any) => {
        // this.messageService.add({
        //   severity: 'error',
        //   summary: 'Thất bại',
        //   detail: errorMessage[0].detail??"Lỗi hệ thống",
        //   life: notiTime
        // });
        this.confirmModalPhatHanh.closeModal();
      }
    }

    //call api
    this.orderStore.signAllInvoice(request);
  }

  formatDate(date: any) {
    if (date) {
      var currentDate = date.split("-");
      return currentDate[2] + "-" + currentDate[1] + "-" + currentDate[0];
    }
    return "";
  }

  isValidDateRange(startDate: any, endDate: any) {
    const toDateOnly = (d: any) => {
      const date = new Date(d);
      return new Date(date.getFullYear(), date.getMonth(), date.getDate());
    };

    const start = toDateOnly(startDate);
    const end = toDateOnly(endDate);

    const isToday =
      start.getTime() === end.getTime()

    return isToday;
  }

}
