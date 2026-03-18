import { AsyncPipe, NgClass, NgFor, NgIf } from '@angular/common';
import { AfterViewInit, Component, DestroyRef, ElementRef, inject, OnInit, QueryList, ViewChild, ViewChildren, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { SearchCustomerRequest } from 'app/core/models/request/sale/search-customer-request';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { DatePickerModule } from 'primeng/datepicker';
import { InputIconModule } from 'primeng/inputicon';
import { animate, style, transition, trigger } from '@angular/animations';

import { debounceTime, distinctUntilChanged, Observable, Subject, Subscription } from 'rxjs';
import { ModalCustomerComponent } from '../modal-customer/modal-customer.component';
import { CustomerStore } from 'app/core/stores/customer.store';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { InfinityScrollDirective } from '@shared/directives/infinity-scroll.directive';
import { ExtrainfoCustomerComponent } from "../extrainfo-customer/extrainfo-customer.component";
import { TooltipModule } from 'primeng/tooltip';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { SharedModule } from '../../order-create/mobile/sale-search-customer-mobile/scroll.module';
import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { AuthService } from 'app/core/services/api/auth.service';

@UntilDestroy()
@Component({
  selector: 'app-customer-search',
  imports: [SharedModule, TooltipModule, DatePickerModule, NgClass, AmInputComponent, InfinityScrollDirective, ModalCustomerComponent, InputIconModule, NgIf, AsyncPipe, ExtrainfoCustomerComponent],
  templateUrl: './customer-search-component.component.html',
  styleUrl: './customer-search-component.component.css',
  animations: [
    trigger('fadeInOut', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(5px)' }),
        animate('200ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ]),
      transition(':leave', [
        animate('150ms ease-in', style({ opacity: 0, transform: 'translateY(5px)' }))
      ])
    ])
  ]
})
export class CustomerSearchComponentComponent implements OnInit, AfterViewInit {
  @ViewChild('scrollContainer') scrollContainer?: ElementRef<any>;
  @ViewChildren('suggestItem') suggestionItems!: QueryList<ElementRef>;
  @ViewChild(CdkVirtualScrollViewport) viewport!: CdkVirtualScrollViewport;
    @Input() selectedCustomer: any = null;
  @Output() customerSelected = new EventEmitter<any>();
  @Output() customerRemoved = new EventEmitter<void>();

ngOnChanges(changes: SimpleChanges): void {
  if (changes['selectedCustomer']) {
    const customer = changes['selectedCustomer'].currentValue;
    console.log('ngOnChanges customer:', customer); // ← THÊM
    if (customer && customer.ID) {
      this.createOrderStore.selectCustomerToTab(customer);
      console.log('Called selectCustomerToTab'); // ← THÊM
    } else {
      this.createOrderStore.removeCustomer();
      this.createOrderStore.resetSearchFieldProduct({ type: 'customer', isRemoveKeyWord: true });
    }
  }
}

  dataVm$: Observable<any>;
  searchSubject = new Subject<string>();
  subscription!: Subscription;
  isVisible: boolean = false;
  isVisibleExtra: boolean = false;
  currentCustomer: any;
  isDropdown: boolean = false;
  pageSearch: number = 1;
  searchValue: string = '';
  page: number = 1;
  selectedMethod: string = '4';
  pageSize: number = 10;
  headerTitleDialog: string = 'Tạo mới khách hàng';
  headerTitleDialogExtra: string = 'Sửa thông tin khách hàng trên hóa đơn';
  methodPayment: Array<any> = [
    { id: 1, name: 'Tiền mặt', value: '4' },
    { id: 2, name: 'Chuyển khoản', value: '5' },
    // { id: 3, name: 'Thẻ', value: 'card' },
    // { id: 4, name: 'Ví', value: 'wallet' },
  ];

  fns: any = {
    isCreate: true,
    isDetail: true,
    isDelete: true,
    isUpdate: true,
  }
  routes = {
    isCreate: '/customer/create/order',
  };


  constructor(
    private createOrderStore: CreateOrderStore,
    private customerStore: CustomerStore,
    private keyGaimStore: KeygaimStore,
    private authService: AuthService
  ) {
    this.createOrderStore.setCustomers();

    this.dataVm$ = this.createOrderStore.dataSearchVm$;
    this.createOrderStore.setEndCustomerRecord(true);
    this.page = 1;

    this.fns = this.authService.checkPermissions(this.routes);
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      // this.viewport.scrollToIndex(10, 'smooth');
    });
  }

  ngOnInit(): void {
    this.search();
    // this.getAllCustomer();
    // this.autoSetCustomerToTab();
    this.keyGaimStore.getConfigSuDung("SUDUNGMANHOM");
    this.createOrderStore.resetSearchFieldProduct({ type: 'customer', isRemoveKeyWord: true });

  }

  onChangeSearch(keyword: any) {
    // if (keyword == '' || keyword == null || keyword == undefined) {
    //   this.createOrderStore.resetSearchFieldProduct({ type: 'customer', isRemoveKeyWord: true });
    // }
    this.searchSubject.next(keyword);
    this.searchValue = keyword;

  }

  search() {
    this.subscription = this.searchSubject.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      untilDestroyed(this)
    ).subscribe(keyword => {
      const trimmedKeyword = keyword.trim();
      // if (trimmedKeyword == "") {
      //   this.page = 1;
      //   this.getAllCustomer();
      //   return;
      // }
      // Điều kiện tránh gọi API khi không cần thiết
      if (!trimmedKeyword || trimmedKeyword.length < 0) return;

      const request: SearchCustomerRequest = {
        Keyword: trimmedKeyword,
        PageNumber: 1,
        PageSize: this.pageSize,
        Status: "",
        SortBy: "",
        SortDir: "",
        typeCustomerId: "",
        FilterByType: "TEN_KH",
        Year: new Date().getFullYear()
      };

      this.createOrderStore.searchCustomer(request);

      this.pageSearch = 1;

      setTimeout(() => {
        if (this.scrollContainer) {
          this.scrollContainer.nativeElement.scrollTop = 0;
        }
      }, 0);
    });
  }

  getAllCustomer() {
    const request: SearchCustomerRequest = {
      Keyword: "",
      PageNumber: this.page,
      PageSize: this.pageSize,
      Status: "",
      SortBy: "",
      SortDir: "",
      typeCustomerId: "",
      FilterByType: "TEN_KH",
      Year: new Date().getFullYear()
    };

    this.createOrderStore.getAllCustomer(request);
  }

  showDialog() {
    this.isVisible = !this.isVisible;
    this.currentCustomer = null;
    this.headerTitleDialog = "Tạo mới khách hàng";
    this.customerStore.setCurrentCustomer({ key: 'item', value: undefined });
  }

  onHide(event: any) {
    this.isVisible = event;
  }

  onHideExtra(event: any) {
    this.headerTitleDialogExtra = "Sửa thông tin khách hàng trên hóa đơn";
    this.isVisibleExtra = event;
  }

  showInfor(customer: any) {
    this.currentCustomer = customer;
    this.isVisible = !this.isVisible;
    this.headerTitleDialog = "Sửa thông tin khách hàng";
    this.customerStore.setCurrentCustomer({ key: 'item', value: customer });
  }

  removeCustomer() {
    this.createOrderStore.removeCustomer();
    this.createOrderStore.getCurrentCart();
    this.isDropdown = false;
    this.customerRemoved.emit();
  }

  trackById(index: number, item: any): number {
    return item.id;
  }

  selectCustomerToTab(item: any) {
    console.log('Customer selected:', item); // ← THÊM
    this.createOrderStore.selectCustomerToTab(item);
    this.createOrderStore.resetSearchFieldProduct({ type: 'customer', isRemoveKeyWord: true });
    this.createOrderStore.getCurrentCart();
    this.createOrderStore.setType({ type: 'customer-all', isDropdown: false })
    this.customerSelected.emit(item);
  }

  autoSetCustomerToTab() {
    this.customerStore.getCurrentCustomerId$.pipe(untilDestroyed(this)).subscribe(item => {
      if (item != undefined) {
        this.customerStore.getDetailCustomer(item);

        this.customerStore.getCurrentCustomer$.pipe(untilDestroyed(this)).subscribe(customer => {
          this.selectCustomerToTab(customer);
        })
      }
    });
  }


  showPopUp() {
  }


  async dropdownCustomer(isDropdown: boolean, currentCustomer: any) {
    if (!isDropdown) {
      this.createOrderStore.setType({ type: 'customer-all', isDropdown: true })
    } else {
      this.createOrderStore.setType({ type: 'customer-all', isDropdown: false })
    }
    var indexOfCus = await this.findIndexOfCustomer(currentCustomer?.ID);
    this.getAllCustomer();

    this.scrollTo(indexOfCus);
  }



  onSrcolldFn() {
    this.page = this.page + 1;
    //kiêm tra xem is end record chưa

    this.getAllCustomer();
  }

  onScrollSearch($event: any) {
    this.pageSearch = this.pageSearch + 1;

    const request: SearchCustomerRequest = {
      Keyword: this.searchValue,
      PageNumber: this.pageSearch,
      PageSize: this.pageSize,
      Status: "",
      SortBy: "",
      SortDir: "",
      typeCustomerId: "",
      FilterByType: "TEN_KH",
      Year: new Date().getFullYear()
    };

    this.createOrderStore.searchCustomer(request);
  }

  async editExtraInfo(customer: any) {
    this.isVisibleExtra = !this.isVisibleExtra;
    this.headerTitleDialogExtra = this.headerTitleDialogExtra + " - MST: " + customer?.MST
    this.createOrderStore.getCurrentCart();
  }

  findIndexOfCustomer(customerId: number): Promise<number> {
    return new Promise(resolve => {
      this.createOrderStore.customerReady$
        .pipe(untilDestroyed(this))
        .subscribe(customers => {
          const indexItem = customers?.findIndex((x: any) => x.ID === customerId) ?? -1;
          resolve(indexItem);
        });
    });
  }
  scrollTo(index: number) {
    if (!this.viewport) {
      setTimeout(() => this.scrollTo(index), 100);
      return;
    }
    this.viewport.scrollToIndex(index, 'smooth');
  }
}