import { AsyncPipe, Location, NgIf, NgClass, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, ElementRef, ViewChild } from '@angular/core';
import { ActivatedRoute, NavigationStart, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { AmSelectComponent } from '@hello_nam/ui-sdk';
import { InfinityScrollDirective } from '@shared/directives/infinity-scroll.directive';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { formatDateYYYYmmDD, generateYears } from '@shared/utils/utils';
import { SearchInvoiceListRequest } from 'app/core/models/request/sale/invoicevat3331/search-invoice-request';
import { FormatCurrencyPipe } from 'app/core/pipes/format-currency.pipe';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { InvoiceVatStore } from 'app/core/stores/invoice-vat3331.store';
import { OrderStore } from 'app/core/stores/sale.store';
import { TKStore } from 'app/core/stores/tk.store';
import { MessageService } from 'primeng/api';
import { InputIconModule } from 'primeng/inputicon';
import { debounceTime, distinctUntilChanged, filter, firstValueFrom, Observable, Subject, Subscription } from 'rxjs';
import { SharedModule } from '../sale-search-customer-mobile/scroll.module';
import { ToastrService } from 'ngx-toastr';

@UntilDestroy()
@Component({
  selector: 'app-sale-hdother-order',
  imports: [NgIf, AsyncPipe, SharedModule, ConfirmModalComponent, FormatCurrencyPipe, DatePipe, InfinityScrollDirective, ConfirmModalComponent, AmInputComponent, AmSelectComponent, InputIconModule, NgClass],
  templateUrl: './sale-hdother-order.component.html',
  styleUrl: './sale-hdother-order.component.css',
})
export class SaleHdotherOrderComponent {
  dataVm$: Observable<any>;
  @ViewChild('confirmModal') confirmModal!: ConfirmModalComponent;
  currentCart: any;
  years: any[] = [
  ];
  @ViewChild('scrollContainer') scrollContainer?: ElementRef<any>;

  searchSubject = new Subject<string>();
  searchText: any = '';

  year: any;
  subscription!: Subscription;

  filterBy = [
    { id: 6, name: 'Số hđ', value: 'SO_HD' },
    { id: 1, name: 'Tên kh', value: 'TEN_KH' },
    { id: 2, name: 'MST', value: 'MST_KH' },
  ]

  defaultFilterBy: any = this.filterBy[0];
  filterByValue: any = this.defaultFilterBy.value;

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
  defaultYear: any;
  content = "";

  constructor(private activeRouter: ActivatedRoute, private toastr: ToastrService, private invoiceVatStore: InvoiceVatStore, private tkStore: TKStore, private messageService: MessageService, private router: Router, private createOrderStore: CreateOrderStore, private location: Location, private cdr: ChangeDetectorRef, private orderStore: OrderStore) {
    this.dataVm$ = this.invoiceVatStore.invoiceVatVm$;
  }

  ngOnInit(): void {
    this.invoiceVatStore.setFieldStore({ key: 'invoiceList', data: [] })
    this.invoiceVatStore.setFieldStore({ key: 'isEndGetAllOrderRecords', data: false })
    this.router.events
      .pipe(filter(event => event instanceof NavigationStart), untilDestroyed(this))
      .subscribe(event => {

        if (event.navigationTrigger === 'popstate') {
          this.router.navigate(['/sale/create/payment']);
        }

      });
    this.invoiceType = this.activeRouter.snapshot.params['id'];
    this.tkStore.getFinanceYears();
    this.tkStore.data$.pipe(untilDestroyed(this)).subscribe(item => {
      this.years = generateYears(item);
      this.getCurrentData();

    });

    this.search();
    this.getInvoiceList();
  }

  search() {
    this.subscription = this.searchSubject.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      untilDestroyed(this)
    ).subscribe(keyword => {
      const trimmedKeyword = keyword.trim();

      this.invoiceVatStore.setFieldStore({ key: 'invoiceList', data: [] })
      this.invoiceVatStore.setFieldStore({ key: 'isEndGetAllOrderRecords', data: false })
      if (!trimmedKeyword || trimmedKeyword.length < 0) {
        this.page = 1;
        this.getInvoiceList();
        return;
      };

      const req: SearchInvoiceListRequest = {
        PageNumber: this.page,
        PageSize: this.pageSize,
        Keyword: trimmedKeyword ?? "",
        SortBy: "",
        SortDir: "",
        Status: "",

        Year: this.year,
        Quarter: "",
        FromMonth: "0",
        ToMonth: "0",
        FromDate: "",
        ToDate: "",
        Type: this.invoiceType,
        FilterByType: this.filterByValue
      }

      this.invoiceVatStore.getInvoiceHDDCTTListMobile(req);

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

      this.invoiceVatStore.setFieldStore({ key: 'invoiceList', data: [] })
      this.invoiceVatStore.setFieldStore({ key: 'isEndGetAllOrderRecords', data: false })
      this.getInvoiceList();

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
    this.content = `Bạn có chắc chắn muốn chọn hóa đơn này ${this.invoiceType=="DC"?"điều chỉnh": "thay thế"} không?`
    this.confirmModal.open();
  }

  async onSelectInvoice() {
    if (this.selectedItems == '' || this.selectedItems == null) {
      return;
    }

    //thực hiện lấy invoice root id
    const invoice = this.selectedItems;
    const rootId = invoice?.SHOP_ID;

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

    this.router.navigate(['/sale/create/saleing']);
  }

  reloadTempOrder() {
    this.page = 1;
    this.getInvoiceList();
  }

  getInvoiceList() {
    const req: SearchInvoiceListRequest = {
      PageNumber: this.page,
      PageSize: this.pageSize,
      Keyword: this.searchText,
      SortBy: "",
      SortDir: "",
      Status: "",

      Year: this.year,
      Quarter: "",
      FromMonth: "0",
      ToMonth: "0",
      FromDate: "",
      ToDate: "",
      Type: this.invoiceType,
      FilterByType: this.filterByValue
    }

    this.invoiceVatStore.getInvoiceHDDCTTListMobile(req);
  }

  onSrcolldFn($event: any) {
    this.page = this.page + 1;
    this.getInvoiceList();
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
}
