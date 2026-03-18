import { AsyncPipe, Location, NgIf, NgClass, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, ElementRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { InfinityScrollDirective } from '@shared/directives/infinity-scroll.directive';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { generateYears, notiTime } from '@shared/utils/utils';
import { SearchOrderRequest } from 'app/core/models/request/sale/search-order-request';
import { FormatCurrencyPipe } from 'app/core/pipes/format-currency.pipe';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { DeleteOrderEffectParams, OrderStore } from 'app/core/stores/sale.store';
import { TKStore } from 'app/core/stores/tk.store';
import { MessageService } from 'primeng/api';
import { InputIconModule } from 'primeng/inputicon';
import { debounceTime, distinctUntilChanged, Observable, Subject, Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { SharedModule } from '../../../order-create/mobile/sale-search-customer-mobile/scroll.module';
import { BreadcrumbComponent_ } from '@shared/components/breadcrumb/breadcrumb.component';
import { AuthStore } from 'app/core/stores/auth.store';
import { DatePickerModule } from 'primeng/datepicker';
import { FormsModule } from '@angular/forms';
import { OrderDetailMobileComponent } from '../../../order-detail/mobile/order-detail-mobile/order-detail-mobile.component';
import { AuthService } from 'app/core/services/api/auth.service';
import { PrintPopupComponent } from '../../components/print-popup/print-popup.component';
import { PrintPdfReq } from 'app/core/models/request/sale/create-order-request';
import { KeygaimStore } from 'app/core/stores/keygaim.store';

@UntilDestroy()
@Component({
  selector: 'app-order-data-mobile',
  imports: [ConfirmModalComponent, PrintPopupComponent, OrderDetailMobileComponent, FormsModule, DatePickerModule, NgIf, AsyncPipe, SharedModule, BreadcrumbComponent_, FormatCurrencyPipe, DatePipe, InfinityScrollDirective, AmInputComponent, InputIconModule, NgClass],
  templateUrl: './order-data-mobile.component.html',
  styleUrl: './order-data-mobile.component.css',
  providers: [DatePipe]
})
export class OrderDataMobileComponent {
  dataVm$: Observable<any>;
  isVisible: boolean = false;
  itemToDelete: any;
  @ViewChild('confirmModal') confirmModal!: ConfirmModalComponent;
  currentCart: any;
  years: any[] = [
  ];
  @ViewChild('scrollContainer') scrollContainer?: ElementRef<any>;

  searchSubject = new Subject<string>();
  defaultYear: any;
  searchText: any = '';

  dataKeygaimVm$: Observable<any>;
  year: any;
  subscription!: Subscription;


  filterBy = [
    { id: 6, name: 'Số hđ', value: 'SO_HD' },
    { id: 1, name: 'Tên kh', value: 'TEN_KH' },
    { id: 2, name: 'MST', value: 'MST_KH' },
  ]

  defaultFilterBy: any = this.filterBy[0];
  filterByValue: any = this.defaultFilterBy.value;
  isVisiblePrintPopup: boolean = false;
  pageSize = 10;
  page: number = 1;

  quarters: any[] = [
    { id: 1, name: 'I', value: '1' },
    { id: 2, name: 'II', value: '2' },
    { id: 3, name: 'III', value: '3' },
    { id: 4, name: 'IV', value: '4' },
  ];
  quarter: any;
  selectedItems: any;
  invoiceType: any;
  rangeDates: any;
  fromDate: any = "";
  toDate: any = "";

  fns: any = {
    isDetail: true,
  }

  routes = {
    isDetail: '/sale/detail/:id',
  };

  constructor(private keyGaimStore: KeygaimStore, private authService: AuthService, private datePipe: DatePipe, private activeRouter: ActivatedRoute, private toastr: ToastrService, private tkStore: TKStore, private messageService: MessageService, private router: Router, private createOrderStore: CreateOrderStore, private location: Location, private cdr: ChangeDetectorRef, private orderStore: OrderStore, private authStore: AuthStore) {
    this.authStore.setTimeout("order");
    this.fns = this.authService.checkPermissions(this.routes);
    this.dataKeygaimVm$ = this.keyGaimStore.dataKeygaimVm$;
    this.dataVm$ = this.orderStore.dataOrderVm$;

  }

  ngOnInit(): void {
    this.setRangeDate();
    this.orderStore.setFieldStore({ key: 'orderListMobile', data: [] })
    this.orderStore.setFieldStore({ key: 'isEndGetAllOrderRecords', data: false })


    this.tkStore.getFinanceYears();
    this.tkStore.data$.pipe(untilDestroyed(this)).subscribe(item => {
      this.years = generateYears(item);

      this.getCurrentData();
    });
    this.getInvoiceList();

    this.search();

  }

  search() {
    this.subscription = this.searchSubject.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      untilDestroyed(this)
    ).subscribe(keyword => {
      const trimmedKeyword = keyword.trim();
      this.orderStore.setFieldStore({ key: 'orderListMobile', data: [] })
      this.orderStore.setFieldStore({ key: 'isEndGetAllOrderRecords', data: false })
      if (!trimmedKeyword || trimmedKeyword.length < 0) {
        this.page = 1;
        this.getInvoiceList();
        return;
      };

      const orderRequest: SearchOrderRequest = {
        PageNumber: this.page,
        PageSize: this.pageSize,
        Keyword: trimmedKeyword ?? "",
        SortBy: "",
        SortDir: "",
        Status: "",
        fromDate: this.fromDate,
        toDate: this.toDate,
        year: this.year,
        month: 0,
        OrderStatus: "1",
        accountId: "",
        FilterByType: "TEN_KH",
        isTemp: false,
        IsProductAndCustomer: false,
        IsMobileScreen: true
      }

      this.orderStore.getOrderListMobile(orderRequest);

      this.page = 1;

      setTimeout(() => {
        if (this.scrollContainer) {
          this.scrollContainer.nativeElement.scrollTop = 0;
        }
      }, 0);
    });
  }

  onChangeSearch(keyword: any) {
    if (keyword == '' || keyword == null || keyword == undefined) {
      // this.createOrderStore.resetSearchField();
    }
    this.searchSubject.next(keyword);
    this.searchText = keyword;
    this.page = 1;
  }

  onChange($event: any, type: string) {
    this.page = 1;
    if (type == 'year') {
      this.year = $event.value;
      this.orderStore.setFieldStore({ key: 'orderListMobile', data: [] })
      this.orderStore.setFieldStore({ key: 'isEndGetAllOrderRecords', data: false })
      this.getInvoiceList()
    }
    else if (type == "filterBy") {
      this.filterByValue = $event.value;
    }
  }

  handleBack() {
    this.location.back();
  }

  trackById(index: number, cart: any): number {
    return cart.uuId;
  }

  selectInvoice(item: any) {
    this.selectedItems = item;
    this.confirmModal.open();
  }

  getInvoiceList() {
    const orderRequest: SearchOrderRequest = {
      PageNumber: this.page,
      PageSize: this.pageSize,
      Keyword: this.searchText ?? "",
      SortBy: "",
      SortDir: "",
      Status: "",
      fromDate: this.fromDate,
      toDate: this.toDate,
      year: this.year,
      month: 0,
      OrderStatus: "1",
      accountId: "",
      // FilterByType: this.filterByValue ?? "SO_HD",
      FilterByType: "TEN_KH",
      isTemp: false,
      IsProductAndCustomer: false,
      IsMobileScreen: true
    }

    this.orderStore.getOrderListMobile(orderRequest);
  }

  onSrcolldFn($event: any) {
    this.page = this.page + 1;
    this.getInvoiceList();
  }

  goToDetail(item: any) {
    // void this.router.navigate(['sale', 'detail', item?.SHOP_ID]);
    if (this.fns['isDetail']) {
      this.orderStore.getDetailOrder(item?.SHOP_ID);

      this.isVisible = true;
    } else {
      this.isVisible = false;
      this.toastr.error("Bạn không có quyền truy cập chức năng này.")
    }

  }

  getCurrentData() {
    //get the current year and month 
    //then set the default year and month
    //then call the getInvoiceList method
    this.resetAllFilter();

    const currentDate = new Date();
    this.defaultYear = this.years.find(item => item.value == currentDate.getFullYear());

    this.year = this.defaultYear?.value;

    this.page = 1;
    this.pageSize = 10;

    this.getInvoiceList();

  }

  resetAllFilter() {
    this.defaultYear = {};

    this.page = 1;
    this.pageSize = 10;
  }

  setRangeDate() {
    const start = new Date();
    const end = new Date();
    this.rangeDates = [start, end];
    this.fromDate = this.convertDateFormat(start);
    this.toDate = this.convertDateFormat(end);
  }

  onChangeDate($event: any) {
    if ($event[0] != null && $event[1] != null) {
      //thực hiện lọc
      var startDate = this.convertDateFormat($event[0]);
      var endDate = this.convertDateFormat($event[1]);

      this.fromDate = startDate;
      this.toDate = endDate;
      this.orderStore.setFieldStore({ key: 'orderListMobile', data: [] })
      this.orderStore.setFieldStore({ key: 'isEndGetAllOrderRecords', data: false })
      this.getInvoiceList()
      // this.search();
    }

  }
  convertDateFormat(date: any) {
    const formattedDate = this.datePipe.transform(date, 'yyyy-MM-dd');
    return formattedDate;
  }

  handleDeleteOrder() {
    const orderIds = [this.itemToDelete?.SHOP_ID];
    const req: DeleteOrderEffectParams = {
      orderIds: orderIds,
      onSuccess: () => {
        this.orderStore.setFieldStore({ key: 'orderListMobile', data: [] })
        this.orderStore.setFieldStore({ key: 'isEndGetAllOrderRecords', data: false })
        this.getInvoiceList();
        this.messageService.add({
          severity: 'success',
          summary: 'Thông báo',
          detail: 'Hủy thành công',
          life: notiTime
        });
        this.confirmModal.closeModal();
      },
      onError: (message: string) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Hủy thất bại',
          detail: message,
          life: notiTime
        });
        this.confirmModal.closeModal();

      }
    }
    this.orderStore.deleteOrder(req);
  }

  onHide($event: any) {
    this.isVisible = $event;
  }

  onClosePrintPopup() {
    this.isVisiblePrintPopup = false;
  }
  showPopup(shopId: string) {
    this.handlePdf(shopId);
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

  onShowModal(item: any) {
    this.itemToDelete = item;
    this.confirmModal.open();
  }

}
