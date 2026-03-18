import { AsyncPipe, Location, NgClass, NgIf, NgStyle } from '@angular/common';
import { ApplicationRef, ChangeDetectorRef, Component, ComponentFactoryResolver, ElementRef, inject, Injector, ViewChild } from '@angular/core';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { combineLatest, debounceTime, distinctUntilChanged, Observable, Subject, Subscription } from 'rxjs';
import { SearchCustomerRequest } from 'app/core/models/request/sale/search-customer-request';
import { InfinityScrollDirective } from '@shared/directives/infinity-scroll.directive';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomerStore } from 'app/core/stores/customer.store';
import { UiScrollModule } from 'ngx-ui-scroll';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { ToastModule } from 'primeng/toast';
import { ModalCustomerComponent } from 'app/features/sales/sale/components/modal-customer/modal-customer.component';
import { SharedModule } from 'app/features/sales/sale/order-create/mobile/sale-search-customer-mobile/scroll.module';
import { BreadcrumbComponent_ } from '@shared/components/breadcrumb/breadcrumb.component';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { AuthService } from 'app/core/services/api/auth.service';
import { SelectModule } from 'primeng/select';
import { CategoryStore } from 'app/core/stores/category.store';
import { FormsModule } from '@angular/forms';

@UntilDestroy()
@Component({
  selector: 'app-customer-data-mobile',
  imports: [FormsModule, NgClass, NgStyle, SelectModule, SharedModule, AsyncPipe, AmInputComponent, AmButtonComponent, BreadcrumbComponent_, ToastModule, ModalCustomerComponent, InfinityScrollDirective, NgIf, UiScrollModule],
  templateUrl: './customer-data-mobile.component.html',
  styleUrl: './customer-data-mobile.component.css'
})
export class CustomerDataMobileComponent {
  @ViewChild('scrollContainer') scrollContainer?: ElementRef<any>;
  @ViewChild(CdkVirtualScrollViewport) viewport!: CdkVirtualScrollViewport;

  isVisible: boolean = false;
  headerTitleDialog: string = "Thêm mới khách hàng";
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
  filterByType: any = "";
  filterByGroup: any = "";
  year: any;
  isDelete: any;
  userId: any;

  itemSize = 100;  // Giá trị mặc định ban đầu
  defaultFilterGroup: any;
  categoryList: any;

  fns: any = {
    isCreate: true,
    isDetail: true,
    isDelete: true,
    isUpdate: true,
  }
  routes = {
    isCreate: '/customer/create',
    isDetail: '/customer/getbyid',
    isDelete: '/customer/delete',
    isUpdate: '/customer/update',
  };

  private cdr = inject(ChangeDetectorRef);
  constructor(private resolver: ComponentFactoryResolver,
    private authService: AuthService,
    private categoryStore: CategoryStore,

    private appRef: ApplicationRef, private injector: Injector, private location: Location, private router: Router, private customerStore: CustomerStore, private activeRouter: ActivatedRoute) {
    this.dataVm$ = this.customerStore.customerVm$;
    this.customerStore.setFieldStore({ key: 'customerList', data: [] })
    this.customerStore.setFieldStore({ key: 'isGetAllData', data: false });
    this.getIdUser();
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
    this.headerTitleDialog = "Sửa thông tin khách hàng";

    this.customerStore.getDetailCustomer(item.ID);
    this.isVisible = true;
    // void this.router.navigate(['customer', 'detail', item?.ID]);
  }

  showModal() {
    this.isVisible = true;
    this.isDelete = false;
    this.headerTitleDialog = "Tạo mới khách hàng";
    this.customerStore.setCurrentCustomer({ key: 'item', value: undefined });
    this.customerStore.setCurrentCustomer({ key: 'groupSelected', value: this.filterByGroup });
  }

  onHide(event: any) {
    this.isVisible = event;
  }

  handleBack() {
    // this.createOrderStore.resetSearchFieldProduct({ type: 'customer', isRemoveKeyWord: true });
    this.location.back();
  }

  search() {
    this.subscription = this.searchSubject.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      untilDestroyed(this)
    ).subscribe(keyword => {
      this.page = 1;
      const trimmedKeyword = keyword.trim();
      this.customerStore.setFieldStore({ key: 'customerList', data: [] })
      this.customerStore.setFieldStore({ key: 'isGetAllData', data: false })
      if (trimmedKeyword == "") {
        this.page = 1;
        this.getList();
        return;
      }

      if (!trimmedKeyword || trimmedKeyword.length < 0) return;

      const customerReq: SearchCustomerRequest = {
        PageNumber: this.page,
        PageSize: this.pageSize,
        Keyword: trimmedKeyword ?? "",
        SortBy: "",
        SortDir: "",
        Status: "",
        typeCustomerId: "",
        CodeCustomer: this.filterByGroup,
        FilterByType: this.filterByType,
        Year: this.year ?? new Date().getFullYear(),
        ID_USER: this.userId
      }

      this.customerStore.getCustomerListMobile(customerReq);

      this.page = 1;

      setTimeout(() => {
        if (this.scrollContainer) {
          this.scrollContainer.nativeElement.scrollTop = 0;
        }
      }, 0);
    });
  }

  getList() {
    const customerReq: SearchCustomerRequest = {
      PageNumber: this.page,
      PageSize: this.pageSize,
      Keyword: this.searchText ?? "",
      SortBy: "",
      SortDir: "",
      Status: "",
      typeCustomerId: "",
      CodeCustomer: this.filterByGroup,
      FilterByType: this.filterByType,
      Year: this.year ?? new Date().getFullYear(),
      ID_USER: this.userId
    }

    this.customerStore.getCustomerListMobile(customerReq);
  }

  getListAfterCreate() {
    this.page = 1;
    this.customerStore.setFieldStore({ key: 'customerList', data: [] })
    this.customerStore.setFieldStore({ key: 'isGetAllData', data: false });
    const customerReq: SearchCustomerRequest = {
      PageNumber: this.page,
      PageSize: this.pageSize,
      Keyword: this.searchText ?? "",
      SortBy: "",
      SortDir: "",
      Status: "",
      typeCustomerId: "",
      CodeCustomer: this.filterByGroup,
      FilterByType: this.filterByType,
      Year: this.year ?? new Date().getFullYear(),
      ID_USER: this.userId,
      IsSortById: false
    }

    this.customerStore.getCustomerListMobile(customerReq);
    // this.getList();
    // this.getList();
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
    // this.currentCustomer = customer;
    this.isVisible = !this.isVisible;
    this.isDelete = true;
    this.headerTitleDialog = "Sửa thông tin khách hàng";
    this.customerStore.setCurrentCustomer({ key: 'item', value: customer });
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

  getIdUser() {
    const permissions = this.authService.getPermissionsFromToken();
    const routesList = permissions.split(",");
    if (routesList.includes('0')) {
      this.userId = this.authService.getIdUserFromToken();
    }
  }

  showDropdown($event: any) {

  }
  onChange($event: any, type: string) {
    if (type == "group") {
      this.page = 1;
      this.filterByGroup = $event;
      this.customerStore.setFieldStore({ key: 'customerList', data: [] })
      this.customerStore.setFieldStore({ key: 'isGetAllData', data: false });
      this.getList();
    }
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
