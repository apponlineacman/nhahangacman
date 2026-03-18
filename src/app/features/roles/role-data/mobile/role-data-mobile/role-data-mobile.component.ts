import { AsyncPipe, Location, NgClass, NgIf } from '@angular/common';
import { ApplicationRef, ChangeDetectorRef, Component, ComponentFactoryResolver, ElementRef, inject, Injector, ViewChild } from '@angular/core';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { debounceTime, distinctUntilChanged, Observable, Subject, Subscription } from 'rxjs';
import { InfinityScrollDirective } from '@shared/directives/infinity-scroll.directive';
import { ActivatedRoute, Router } from '@angular/router';
import { UiScrollModule } from 'ngx-ui-scroll';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { ToastModule } from 'primeng/toast';
import { SharedModule } from 'app/features/sales/sale/order-create/mobile/sale-search-customer-mobile/scroll.module';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { BreadcrumbComponent_ } from '@shared/components/breadcrumb/breadcrumb.component';
import { RoleCreateModalComponent } from 'app/features/roles/components/role-create-modal/role-create-modal.component';
import { SearchRoleRequest } from 'app/core/models/request/role/role-search-request';
import { RoleStore } from 'app/core/stores/role.store';

@UntilDestroy()
@Component({
  selector: 'app-role-data-mobile',
  imports: [SharedModule, AsyncPipe, RoleCreateModalComponent, AmInputComponent, NgClass, AmButtonComponent, BreadcrumbComponent_, ToastModule, InfinityScrollDirective, NgIf, UiScrollModule],
  templateUrl: './role-data-mobile.component.html',
  styleUrl: './role-data-mobile.component.css'
})
export class RoleDataMobileComponent {
  @ViewChild('scrollContainer') scrollContainer?: ElementRef<any>;
  @ViewChild(CdkVirtualScrollViewport) viewport!: CdkVirtualScrollViewport;

  isVisible: boolean = false;
  headerTitleDialog: string = "Tạo mới vai trò";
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
  year: any;
  isDelete: any;

  fns: any = {
    isSearch: true,
    isCreate: true,
    isDetail: true,
    isDelete: true,
    isUpdate: true,
  };

  itemSize = 70;
  private cdr = inject(ChangeDetectorRef);
  constructor(private resolver: ComponentFactoryResolver,
    private appRef: ApplicationRef, private injector: Injector, private location: Location,
    private router: Router, private roleStore: RoleStore, private activeRouter: ActivatedRoute) {
    this.dataVm$ = this.roleStore.roleVm$;

    this.roleStore.setFieldStore({ key: 'isGetAll', data: false });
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
    // this.router.events
    //   .pipe(filter(event => event instanceof NavigationStart), untilDestroyed(this))
    //   .subscribe(event => {
    //     if (event.navigationTrigger === 'popstate') {
    //       this.router.navigate(['/sale/create/saleing']);
    //     }
    //   });
  }

  goToDetail(item: any) {
    this.headerTitleDialog = "Sửa vai trò";
    this.roleStore.getDetailRole(item.ID);
    this.isVisible = true;
  }

  showModal() {
    this.isVisible = true;
    this.isDelete = false;
    this.headerTitleDialog = "Tạo vai trò";
    this.roleStore.setCurrentRole({ key: 'item', value: undefined });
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
      const trimmedKeyword = keyword.trim();
      this.roleStore.setFieldStore({ key: 'roleList', data: [] })
      this.roleStore.setFieldStore({ key: 'isGetAll', data: false })
      if (trimmedKeyword == "") {
        this.page = 1;
        this.getList();
        return;
      }

      if (!trimmedKeyword || trimmedKeyword.length < 0) return;

      const req: SearchRoleRequest = {
        Keyword: trimmedKeyword ?? "",
        PageNumber: this.page,
        PageSize: this.pageSize,
        Status: "",
        SortBy: "",
        SortDir: "",
      }

      this.roleStore.getRoleListMobile(req);

      this.page = 1;

      setTimeout(() => {
        if (this.scrollContainer) {
          this.scrollContainer.nativeElement.scrollTop = 0;
        }
      }, 0);
    });
  }

  getList() {
    const req: SearchRoleRequest = {
      Keyword: this.searchText ?? "",
      PageNumber: this.page,
      PageSize: this.pageSize,
      Status: "",
      SortBy: "",
      SortDir: "",
    }

    this.roleStore.getRoleList(req);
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

  showInfor(item: any) {
    this.isVisible = !this.isVisible;
    this.isDelete = true;
    this.headerTitleDialog = "Sửa vai trò";
    this.roleStore.getDetailRole(item.ID);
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
    event.target.src = '/assets/images/mobile/role/lock.png';
  }
}
