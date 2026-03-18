import { AsyncPipe, Location, NgIf } from '@angular/common';
import { ChangeDetectorRef, Component, ElementRef, inject, Injector, OnInit, ViewChild } from '@angular/core';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { debounceTime, Observable, Subject, Subscription } from 'rxjs';
import { InfinityScrollDirective } from '@shared/directives/infinity-scroll.directive';
import { ActivatedRoute, Router } from '@angular/router';
import { UiScrollModule } from 'ngx-ui-scroll';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { ToastModule } from 'primeng/toast';
import { SharedModule } from 'app/features/sales/sale/order-create/mobile/sale-search-customer-mobile/scroll.module';
import { BreadcrumbComponent_ } from '@shared/components/breadcrumb/breadcrumb.component';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { UserCreateComponent } from 'app/features/users/components/user-create/user-create.component';
import { UserStore } from 'app/core/stores/user.store';
import { SearchUserRequest } from 'app/core/models/request/user/user-search-request';
import { AuthService } from 'app/core/services/api/auth.service';

@UntilDestroy()
@Component({
  selector: 'app-user-data-mobile',
  imports: [SharedModule, AsyncPipe, UserCreateComponent, AmInputComponent, AmButtonComponent, BreadcrumbComponent_, ToastModule, InfinityScrollDirective, NgIf, UiScrollModule],
  templateUrl: './user-data-mobile.component.html',
  styleUrl: './user-data-mobile.component.css'
})
export class UserDataMobileComponent implements OnInit {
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
  filterByType: any = "TEN_KH";
  filterByGroup: any = "";
  year: any;
  isDelete: any;


  itemSize = 100;  // Giá trị mặc định ban đầu
  fns: any = {
    isSearch: true,
    isCreate: true,
    isDetail: true,
    isDelete: true,
    isUpdate: true,
  };

  routes = {
    isSearch: '/user',
    isCreate: '/user/create',
    isDetail: '/user/getbyid',
    isUpdate: '/user/update',
    isDelete: '/user/delete'
  };
  idx:any = 0;

  private cdr = inject(ChangeDetectorRef);
  constructor(
    private authService: AuthService,
    private injector: Injector, private location: Location, private router: Router, private userStore: UserStore, private activeRouter: ActivatedRoute) {
    this.dataVm$ = this.userStore.dataUserVm$;
    this.page = 1;
    this.userStore.setFieldStore({ key: 'userListSelect', data: [] })
    this.userStore.setFieldStore({ key: 'isGetAllData', data: false });
    this.fns = this.authService.checkPermissions(this.routes);

  }
 

  ngOnInit() {
    this.search();
    this.getList();
  }

  goToDetail(item: any) {
    this.headerTitleDialog = "Sửa người dùng";

    this.userStore.getDetailUser(item.U_ID);
    this.isVisible = true;
    // void this.router.navigate(['customer', 'detail', item?.ID]);
  }

  showModal() {
    this.isVisible = true;
    this.isDelete = false;
    this.headerTitleDialog = "Tạo mới người dùng"
    this.userStore.setCurrentUser(null);
  }

  onHide(event: any) {
    this.isVisible = event;
  }

  handleBack() {
    this.location.back();
  }

  search() {
    this.subscription = this.searchSubject.pipe(
      debounceTime(500),
      // distinctUntilChanged(),
      untilDestroyed(this)
    ).subscribe(keyword => {
      this.page = 1;
      const trimmedKeyword = keyword.trim();
      this.userStore.setFieldStore({ key: 'userListSelect', data: [] })
      this.userStore.setFieldStore({ key: 'isGetAllData', data: false })
      if (trimmedKeyword == "") {
        this.page = 1;
        this.getList();
        return;
      }

      if (!trimmedKeyword || trimmedKeyword.length < 0) return;

      const userReq: SearchUserRequest = {
        Keyword: trimmedKeyword ?? "",
        PageNumber: this.page,
        PageSize: this.pageSize,
        Status: "",
        SortBy: "",
        SortDir: "",
        Type: "",
      }

      this.userStore.getUserListMobile(userReq);

      this.page = 1;

      // setTimeout(() => {
      //   if (this.scrollContainer) {
      //     this.scrollContainer.nativeElement.scrollTop = 0;
      //   }
      // }, 0);
    });
  }

  getList() {
    const userReq: SearchUserRequest = {
      Keyword: this.searchText ?? "",
      PageNumber: this.page,
      PageSize: this.pageSize,
      Status: "",
      SortBy: "",
      SortDir: "",
      Type: "",
    }

    this.userStore.getUserListMobile(userReq);
  }

  getListAfterCreate() {
    this.page = 1;
    this.userStore.setFieldStore({ key: 'userListSelect', data: [] })
    this.userStore.setFieldStore({ key: 'isGetAllData', data: false });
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
  }

  showInfor(user: any) {
    // this.currentCustomer = customer;
    this.isVisible = !this.isVisible;
    this.isDelete = true;
    this.headerTitleDialog = "Sửa người dùng";
    this.userStore.getDetailUser(user.U_ID);
    // this.userStore.setCurrentUser({ key: 'item', value: customer });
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
