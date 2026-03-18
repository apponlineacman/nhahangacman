import { AsyncPipe, Location, NgClass, NgFor, NgIf, NgStyle } from '@angular/common';
import { AfterViewInit, ApplicationRef, ChangeDetectorRef, Component, ComponentFactoryResolver, ComponentRef, ElementRef, inject, Injector, OnChanges, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { combineLatest, debounceTime, distinctUntilChanged, filter, firstValueFrom, Observable, Subject, Subscription } from 'rxjs';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { SearchCustomerRequest } from 'app/core/models/request/sale/search-customer-request';
import { InfinityScrollDirective } from '@shared/directives/infinity-scroll.directive';
import { ActivatedRoute, NavigationStart, Router } from '@angular/router';
import { CustomerStore } from 'app/core/stores/customer.store';
import { UiScrollModule } from 'ngx-ui-scroll';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { CdkVirtualForOf, CdkVirtualScrollViewport, VIRTUAL_SCROLL_STRATEGY } from '@angular/cdk/scrolling';
import { ToastModule } from 'primeng/toast';
import { CustomerCardMobileComponent } from 'app/features/sales/sale/order-create/mobile/components/customer-card-mobile/customer-card-mobile.component';
import { ModalCustomerComponent } from 'app/features/sales/sale/components/modal-customer/modal-customer.component';
import { SharedModule } from 'app/features/sales/sale/order-create/mobile/sale-search-customer-mobile/scroll.module';
import { BreadcrumbComponent_ } from '@shared/components/breadcrumb/breadcrumb.component';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { SearchProductRequest } from 'app/core/models/request/sale/search-product-request';
import { ProductStore } from 'app/core/stores/product.store';
import { FormatCurrencyPipe } from 'app/core/pipes/format-currency.pipe';
import { ProductCreateModalComponent } from '../../../components/product-create-modal/product-create-modal.component';
import { SelectModule } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { CategoryStore } from 'app/core/stores/category.store';
import { AuthService } from 'app/core/services/api/auth.service';

@UntilDestroy()
@Component({
  selector: 'app-product-data-mobile',
  imports: [NgStyle, FormsModule, SelectModule, SharedModule, AsyncPipe, AmInputComponent, FormatCurrencyPipe, ProductCreateModalComponent, NgClass, AmButtonComponent, BreadcrumbComponent_, ToastModule, InfinityScrollDirective, NgIf, UiScrollModule],
  templateUrl: './product-data-mobile.component.html',
  styleUrl: './product-data-mobile.component.css'
})
export class ProductDataMobileComponent {
  @ViewChild('scrollContainer') scrollContainer?: ElementRef<any>;
  @ViewChild(CdkVirtualScrollViewport) viewport!: CdkVirtualScrollViewport;

  isVisible: boolean = false;
  headerTitleDialog: string = "Thêm mới hàng hóa";
  dataVm$: Observable<any>;

  page: number = 1;
  pageSize: number = 10;
  // pageSearch: number = 1;
  searchText: string = "";
  searchSubject = new Subject<string>();
  subscription!: Subscription;
  searchValue: string = '';
  paramRouter: any = "";
  isScrollItem: any = false;
  idxItem: any = 0;
  filterByType: any = "TEN_VT";//MA_VT
  filterByGroup: any = "";
  year: any;
  isDelete: any;
  defaultFilterGroup: any;
  categoryList: any;
  fns: any = {
    isSearch: true,
    isCreate: true,
    isDetail: true,
    isDelete: true,
    isUpdate: true,
  };
  routes = {
    isSearch: '/product',
    isCreate: '/product/create',
    isDetail: '/product/detail/:id',
    isUpdate: '/product/update/:id',
    isDelete: '/product/delete'
  };

  itemSize = 100;
  private cdr = inject(ChangeDetectorRef);
  constructor(private resolver: ComponentFactoryResolver,
    private categoryStore: CategoryStore,
    private authService: AuthService,
    private appRef: ApplicationRef, private injector: Injector, private location: Location,
    private router: Router, private productStore: ProductStore, private activeRouter: ActivatedRoute) {
    this.dataVm$ = this.productStore.productVm$;
    this.productStore.setFieldStore({ key: 'productList', data: [] })
    this.productStore.setFieldStore({ key: 'isGetAll', data: false });
    this.fns = this.authService.checkPermissions(this.routes);

  }


  ngAfterViewInit(): void {
  }

  // findCustomer(customers: any, currentCustomer: any) {
  //   var currentIdx = 0;
  //   for (let i = 0; i < customers?.length; i++) {
  //     this.idxItem++;
  //     const element = customers[i];

  //     if (element.ID == currentCustomer.ID) {
  //       currentIdx = this.idxItem;
  //       break;
  //     }
  //   }

  //   if (currentIdx == 0) {
  //     this.onSrcolldFn();
  //   }
  //   return currentIdx;
  // }

  ngOnInit() {
    this.search();
    this.getList();
    combineLatest([
      this.categoryStore.categoryList$,
      this.categoryStore.getCurrentMaNhom$,
    ])
      .pipe(
        untilDestroyed(this)
      )
      .subscribe(([categorylist, currentMaNhom]) => {
        this.categoryList = [
          { MA_NHOM: '', LABEL: 'Tất cả' },
          ...categorylist.map(c => ({
            ...c,
            LABEL: `${c.MA_NHOM} - ${c.TEN_NHOM}`
          }))
        ];

        this.defaultFilterGroup = this.categoryList[0]?.MA_NHOM;

        // if (currentMaNhom != null && currentMaNhom != undefined && currentMaNhom != '') {
        //   this.defaultFilterGroup = this.categoryList.find((x: any) => x.MA_NHOM == currentMaNhom)?.MA_NHOM;
        // }
      });
  }

  goToDetail(item: any) {
    this.headerTitleDialog = "Sửa thông tin hàng hóa";

    this.productStore.getDetailProduct(item.ID);
    this.isVisible = true;
  }

  showModal() {
    this.isVisible = true;
    this.isDelete = false;
    this.headerTitleDialog = "Tạo mới hàng hóa";
    this.productStore.setCurrentProduct({ key: 'item', value: undefined });
    this.productStore.setCurrentProduct({ key: 'groupSelected', value: this.filterByGroup });

  }

  onHide(event: any) {
    this.isVisible = false;
  }

  handleBack() {
    // this.createOrderStore.resetSearchFieldProduct({ type: 'customer', isRemoveKeyWord: true });
    this.location.back();
  }

  onChange($event: any, type: string) {
    if (type == "group") {
      this.page = 1;
      this.filterByGroup = $event;
      this.productStore.setFieldStore({ key: 'productList', data: [] })
      this.productStore.setFieldStore({ key: 'isGetAll', data: false });
      this.getList();
    }
  }
  search() {
    this.subscription = this.searchSubject.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      untilDestroyed(this)
    ).subscribe(keyword => {
      this.page = 1;
      const trimmedKeyword = keyword.trim();
      this.productStore.setFieldStore({ key: 'productList', data: [] })
      this.productStore.setFieldStore({ key: 'isGetAll', data: false })
      if (trimmedKeyword == "") {
        this.page = 1;
        this.getList();
        return;
      }

      if (!trimmedKeyword || trimmedKeyword.length < 0) return;

      const productReq: SearchProductRequest = {
        Keyword: trimmedKeyword ?? "",
        PageNumber: this.page,
        PageSize: this.pageSize,
        Status: "",
        SortBy: "",
        SortDir: "",
        categoryId: "",
        fromPrice: "",
        toPrice: "",
        FilterByType: this.filterByType,
        GroupCode: this.filterByGroup,
        Year: this.year ?? new Date().getFullYear()
      }
      this.productStore.getProductListMobile(productReq);

      this.page = 1;

      setTimeout(() => {
        if (this.scrollContainer) {
          this.scrollContainer.nativeElement.scrollTop = 0;
        }
      }, 0);
    });
  }

  getList() {
    const productReq: SearchProductRequest = {
      Keyword: this.searchText ?? "",
      PageNumber: this.page,
      PageSize: this.pageSize,
      Status: "",
      SortBy: "",
      SortDir: "",
      categoryId: "",
      fromPrice: "",
      toPrice: "",
      FilterByType: this.filterByType,
      GroupCode: this.filterByGroup,
      Year: this.year ?? new Date().getFullYear()
    }


    this.productStore.getProductListMobile(productReq);
  }

  getListAfterCreate() {
    this.page = 1;
    this.productStore.setFieldStore({ key: 'productList', data: [] })
    this.productStore.setFieldStore({ key: 'isGetAll', data: false })
    this.getList();
  }

  onScrollFn($event: any) {
    this.page = this.page + 1;
    this.getList();
  }

  onChangeSearch(keyword: any) {
    if (keyword == '' || keyword == null || keyword == undefined) {
      // this.createOrderStore.resetSearchFieldProduct({ type: 'customer', isRemoveKeyWord: true });
    }
    this.searchSubject.next(keyword);
    this.searchValue = keyword;
    this.searchText = keyword;
  }

  showInfor(customer: any) {
    this.isVisible = !this.isVisible;
    this.isDelete = true;
    this.productStore.getDetailProduct(customer.ID);
    this.headerTitleDialog = "Sửa thông tin hàng hóa";
  }


  handleClick() {

  }
  trackById(index: number, item: any): number {
    return item.ID;
  }


  emitEditModal(req: any) {
    this.headerTitleDialog = req.headerTitle,
      this.isVisible = req.isShow;
  }

  onImageError(event: any) {
    event.target.src = '/assets/images/mobile/product/1.png';
  }
  // findIndexOfCustomer(customerId: number): Promise<number> {
  //   return new Promise(resolve => {
  //     this.createOrderStore.customerReady$
  //       .pipe(untilDestroyed(this))
  //       .subscribe(customers => {
  //         const indexItem = customers?.findIndex((x: any) => x.ID === customerId) ?? -1;
  //         resolve(indexItem);
  //       });
  //   });
  // }


}
