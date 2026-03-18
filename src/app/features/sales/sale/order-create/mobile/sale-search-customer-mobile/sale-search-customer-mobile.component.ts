import { AsyncPipe, Location, NgClass, NgIf } from '@angular/common';
import { AfterViewInit, ApplicationRef, ChangeDetectorRef, Component, ComponentFactoryResolver, ElementRef, inject, Injector, OnInit, ViewChild } from '@angular/core';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { CustomerCardMobileComponent } from '../components/customer-card-mobile/customer-card-mobile.component';
import { ModalCustomerComponent } from '../../../components/modal-customer/modal-customer.component';
import { combineLatest, debounceTime, distinctUntilChanged, filter, firstValueFrom, Observable, Subject, Subscription } from 'rxjs';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { SearchCustomerRequest } from 'app/core/models/request/sale/search-customer-request';
import { InfinityScrollDirective } from '@shared/directives/infinity-scroll.directive';
import { ActivatedRoute, NavigationStart, Router } from '@angular/router';
import { CustomerStore } from 'app/core/stores/customer.store';
import { UiScrollModule } from 'ngx-ui-scroll';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { SharedModule } from './scroll.module';
import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { ToastModule } from 'primeng/toast';
import { AuthService } from 'app/core/services/api/auth.service';
@UntilDestroy()
@Component({
  selector: 'app-sale-search-customer-mobile',
  imports: [SharedModule, AsyncPipe, AmInputComponent, ToastModule, CustomerCardMobileComponent, ModalCustomerComponent, InfinityScrollDirective, NgIf, UiScrollModule],
  templateUrl: './sale-search-customer-mobile.component.html',
  styleUrl: './sale-search-customer-mobile.component.css',

})
export class SaleSearchCustomerMobileComponent implements OnInit, AfterViewInit {
  @ViewChild('scrollContainer') scrollContainer?: ElementRef<any>;
  @ViewChild(CdkVirtualScrollViewport) viewport!: CdkVirtualScrollViewport;

  isVisible: boolean = false;
  headerTitleDialog: string = "Thêm mới khách hàng";
  dataVm$: Observable<any>;

  page: number = 1;
  pageSize: number = 10;
  pageSearch: number = 1;

  searchSubject = new Subject<string>();
  subscription!: Subscription;
  searchValue: string = '';
  paramRouter: any = "";
  isScrollItem: any = false;
  idxItem: any = 0;

  itemSize = 100;  // Giá trị mặc định ban đầu

  fns: any = {
    isCreate: true,
    isDetail: true,
    isDelete: true,
    isUpdate: true,
    isCreateOrder:true
  }
  
  routes = {
    isCreateOrder: '/customer/create/order',
  };

  private cdr = inject(ChangeDetectorRef);
  constructor(private resolver: ComponentFactoryResolver,
    private authService:AuthService,
    private appRef: ApplicationRef, private injector: Injector, private location: Location, private createOrderStore: CreateOrderStore, private router: Router, private customerStore: CustomerStore, private activeRouter: ActivatedRoute) {
    this.dataVm$ = this.createOrderStore.dataSearchVm$;
    this.createOrderStore.setCustomers();
    this.fns = this.authService.checkPermissions(this.routes);
    this.createOrderStore.setEndCustomerRecord(true);
  }


  ngAfterViewInit(): void {
    combineLatest([
      this.createOrderStore.customerReady$,
      this.createOrderStore.getCustomer$
    ]).pipe(untilDestroyed(this))
      .subscribe(([customers, cus]) => {

        var idx = 0;
        if (customers?.length > 0) {

          if (customers?.length > 10) {
            //slice
            idx = this.findCustomer(customers?.slice((this.page - 1) * 10, customers?.length), cus);

          } else {
            idx = this.findCustomer(customers, cus);
          }
          if (idx != 0 && this.isScrollItem == false) {
            this.scrollTo(idx, cus?.ID);
            this.isScrollItem = true;
          }
        }

        setTimeout(async () => {
          await this.calculateAvgHeightVirtualComponent();
        }, 0)
      });
  }

  findCustomer(customers: any, currentCustomer: any) {
    var currentIdx = 0;
    for (let i = 0; i < customers?.length; i++) {
      this.idxItem++;
      const element = customers[i];

      if (element.ID == currentCustomer.ID) {
        currentIdx = this.idxItem;
        break;
      }
    }

    if (currentIdx == 0) {
      this.onSrcolldFn();
    }
    return currentIdx;
  }

  ngOnInit() {
    this.search();
    this.getAllCustomer();
    this.router.events
      .pipe(filter(event => event instanceof NavigationStart), untilDestroyed(this))
      .subscribe(event => {
        if (event.navigationTrigger === 'popstate') {
          this.router.navigate(['/sale/create/saleing']);
        }
      });
  }

  showModal() {
    this.isVisible = true;
    this.headerTitleDialog = "Tạo mới khách hàng";
    this.customerStore.setCurrentCustomer({ key: 'item', value: undefined });
  }

  onHide(event: any) {
    this.isVisible = event;
  }

  handleBack() {
    this.createOrderStore.resetSearchFieldProduct({ type: 'customer', isRemoveKeyWord: true });
    this.location.back();
  }

  search() {
    this.subscription = this.searchSubject.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      untilDestroyed(this)
    ).subscribe(keyword => {
      const trimmedKeyword = keyword.trim();

      if (trimmedKeyword == "") {
        this.createOrderStore.setCustomers();
        this.page = 1;
        this.getAllCustomer();
        return;
      }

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

  getAllCustomerAfterCreate() {
    this.page = 1;
    this.getAllCustomer();
  }

  onSrcolldFn() {
    this.page = this.page + 1;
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

  onChangeSearch(keyword: any) {
    if (keyword == '' || keyword == null || keyword == undefined) {
      this.createOrderStore.resetSearchFieldProduct({ type: 'customer', isRemoveKeyWord: true });
    }
    this.searchSubject.next(keyword);
    this.searchValue = keyword;
  }

  selectCustomerToTab(item: any) {
    this.createOrderStore.selectCustomerToTab(item);
    this.createOrderStore.resetSearchFieldProduct({ type: 'customer', isRemoveKeyWord: true });
    this.createOrderStore.getCurrentCart();
    this.createOrderStore.setType({ type: 'customer-all', isDropdown: false });

    this.location.back();
  }

  trackById(index: number, item: any): number {
    return item.ID;
  }


  emitEditModal(req: any) {
    this.headerTitleDialog = req.headerTitle,
      this.isVisible = req.isShow;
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

  scrollTo(index: number, custId: any) {
    setTimeout(() => this.viewport.scrollToIndex(index - 1, 'smooth'), 1000);
  }

  async calculateAvgHeightVirtualComponent() {
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.visibility = 'hidden';
    container.style.top = '0';
    container.style.left = '0';
    container.style.width = '100%';
    container.style.pointerEvents = 'none';
    document.body.appendChild(container);

    const items = await firstValueFrom(this.createOrderStore.customerReady$);
    const heights: number[] = [];

    for (const item of items) {
      const factory = this.resolver.resolveComponentFactory(CustomerCardMobileComponent);
      const componentRef = factory.create(this.injector);

      // Gán input
      componentRef.instance.customer = item;
      componentRef.instance.customerName = item.TEN_VT;
      componentRef.instance.customerCode = item.NHOM + item.MA_VT;
      componentRef.instance.customerMst = item.MST;
      componentRef.instance.customerAddress = item.DIACHI;
      componentRef.instance.customerCccd = item.SO_CMT;
      componentRef.instance.customerTel = item.TEL;

      this.appRef.attachView(componentRef.hostView);
      container.appendChild((componentRef.hostView as any).rootNodes[0]);

      // --- Chờ Angular render xong ---
      await new Promise(resolve => setTimeout(resolve, 0));

      // --- Chờ tất cả ảnh load xong ---
      const el = (componentRef.hostView as any).rootNodes[0] as HTMLElement;
      const imgs = el.querySelectorAll('img');
      await Promise.all(Array.from(imgs).map(img => {
        if (img.complete) return Promise.resolve();
        return new Promise(resolve => img.onload = resolve);
      }));

      // Lấy height chính xác
      const h = el.getBoundingClientRect().height;
      heights.push(h);

      // Cleanup
      this.appRef.detachView(componentRef.hostView);
      componentRef.destroy();
    }

    const avgHeight = Math.round(heights.reduce((a, b) => a + b, 0) / heights.length);

    this.itemSize = avgHeight;
    this.viewport?.checkViewportSize();

    document.body.removeChild(container);
  }
}
