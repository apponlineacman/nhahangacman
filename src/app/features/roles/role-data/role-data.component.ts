import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { Component, HostListener, Inject, ViewChild } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AmCustomMenuComponent, TableConfig } from '@hello_nam/ui-sdk';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { AmPaginationComponent } from '@hello_nam/ui-sdk';
import { AmTableComponent_,  } from '@shared/components/table/am-table/am-table.component';
import { checkScreenSize, getKeyStorage, loadColumnsToStorage, notiTime } from '@shared/utils/utils';
import { LoadingService } from 'app/core/services/loading.service';
import { MessageService } from 'primeng/api';
import { CardModule } from 'primeng/card';
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { PaginatorState } from 'primeng/paginator';
import { ToastModule } from 'primeng/toast';
import { Observable } from 'rxjs';
import { AmCardComponent } from '@hello_nam/ui-sdk';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { BreadcrumbComponent_ } from '@shared/components/breadcrumb/breadcrumb.component';
import { DeleteRoleEffectParams, SearchRoleRequest } from 'app/core/models/request/role/role-search-request';
import { RoleStore } from 'app/core/stores/role.store';
import { RoleSearchComponent } from '../components/role-search/role-search.component';
import { RoleCreateModalComponent } from '../components/role-create-modal/role-create-modal.component';
import { AuthService } from 'app/core/services/api/auth.service';
import { TooltipModule } from 'primeng/tooltip';
import { RoleDataMobileComponent } from './mobile/role-data-mobile/role-data-mobile.component';
import { AuthStore } from 'app/core/stores/auth.store';

@Component({
  selector: 'app-role-data',
  imports: [ToastModule,
    AmButtonComponent,
    AmCustomMenuComponent,
    CheckboxModule,
    AmTableComponent_,
    AmPaginationComponent,
    DialogModule,
    CardModule,
    FormsModule,
    ReactiveFormsModule,
    AsyncPipe,
    NgFor,
    NgIf,
    AmCardComponent,
    RoleDataMobileComponent,
    ConfirmModalComponent,
    TooltipModule,
    BreadcrumbComponent_, RoleSearchComponent, RoleCreateModalComponent],
  templateUrl: './role-data.component.html',
  styleUrl: './role-data.component.css'
})
export class RoleDataComponent {
  @ViewChild('confirmModal') confirmModal!: ConfirmModalComponent;
  headerTitleDialog: string = "Tạo vai trò"
  isVisible: boolean = false;
  dataRoleVm$: Observable<any>;
  page = 1;
  pageSize = 10;
  formSearchValue: any;
  fromDate: any;
  toDate: any;
  year: any;
  month: any;
  filterByType: any;
  filterByGroup: any;
  first: any = 0;
  rows: any = 10;
  selectedItems: any[] = [];
  itemToDelete: any;
  columns: any = [
  ]
  check: boolean = true;
  visible: boolean = false;
  tableConfig: TableConfig = {
  };

  data: any;
  isMobile: boolean = false;
  defaultColumns = [
    { id: 1, title: 'Tên vai trò', isShow: true, className: 'cell-role-name', field: 'ROLE_NAME' },
    { id: 2, title: 'Mô tả', isShow: true, className: 'cell-description', field: 'DESCRIPTION' },
    { id: 3, title: 'Ngày tạo', isShow: true, className: 'cell-created-date', field: 'CREATED_AT', type: 'date' },
  ];
  fns: any = {
    isSearch: true,
    isCreate: true,
    isDetail: true,
    isDelete: true,
    isUpdate: true,
  };

  routes = {
    isSearch: '/role',
    isCreate: '/role/create',
    isDetail: '/role/getbyid',
    isDelete: '/role/delete',
    isUpdate: '/role/update',
  };

  constructor(
    private roleStore: RoleStore,
    private router: Router,
    private messageService: MessageService,
    private authService: AuthService,
    private authStore: AuthStore,
    @Inject(LoadingService) private loadingService: LoadingService
  ) {
    this.dataRoleVm$ = this.roleStore.roleVm$;
    this.fns = this.authService.checkPermissions(this.routes);
    this.authStore.setTimeout("order");

  }

  ngOnInit(): void {
    this.isMobile = checkScreenSize();

    this.getList();
    this.columns = this.loadColumnsToStorage();
    this.tableConfig = {
      isSortIconColumn: false,
      isCheckbox: true,
      columns: this.columns,
      isCaption: true,
      isShowIcon: true
    }
  }

  onUnselectRow($event: any) {
    this.selectedItems = this.selectedItems.filter(item => item.ID !== $event);
  }

  getList() {
    this.loadingService.show();
    const req: SearchRoleRequest = {
      Keyword: this.formSearchValue ?? "",
      PageNumber: this.page,
      PageSize: this.pageSize,
      Status: "",
      SortBy: "",
      SortDir: "",
    }

    this.roleStore.getRoleList(req);
    this.loadingService.hide();
    // this.data = [
    //   {
    //     ID: '1',
    //     ROLENAME: 'Quản trị hệ thống',
    //     DESCRIPTION: 'Toàn quyền',
    //     CREATED_DATE: '01/01/2024',
    //   },
    //   {
    //     ID: '2',
    //     ROLENAME: 'Quản lý',
    //     DESCRIPTION: 'Quản lý người dùng',
    //     CREATED_DATE: '05/01/2024',
    //   },
    //   {
    //     ID: '3',
    //     ROLENAME: 'Nhân viên',
    //     DESCRIPTION: 'Truy cập hạn chế',
    //     CREATED_DATE: '10/01/2024',
    //   },
    //   {
    //     ID: '4',
    //     ROLENAME: 'Khách',
    //     DESCRIPTION: 'Chỉ xem dữ liệu',
    //     CREATED_DATE: '15/01/2024',
    //   },
    //   {
    //     ID: '5',
    //     ROLENAME: 'Kiểm toán',
    //     DESCRIPTION: 'Xem và xuất báo cáo',
    //     CREATED_DATE: '20/01/2024',
    //   },
    // ];

  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.isMobile = checkScreenSize();
  }

  onPageChange(paginatorState: PaginatorState): void {
    this.page = paginatorState.page! + 1 || 1;
    this.pageSize = paginatorState.rows || 10;
    this.getList();
  }

  doFilter(event: any) {
    this.formSearchValue = event.searchText;
    this.getList();
  }

  goToDetail(item: any) {
    this.headerTitleDialog = "Sửa vai trò";
    this.roleStore.getDetailRole(item.ID);
    this.isVisible = true;
  }

  onShowModal(item: any) {
    this.itemToDelete = item;

    this.visible = !this.visible;
    this.confirmModal.open();
  }

  isSelected(item: any): boolean {
    return this.selectedItems?.some(o => o.ID === item.ID);
  }

  getSelectedRows(rows: any) {
    this.selectedItems = rows;
  }

  handleDelete() {
    const ids = [this.itemToDelete?.ID];
    const req: DeleteRoleEffectParams = {
      roleIds: ids,
      onSuccess: () => {
        this.getList();
        this.visible = !this.visible;
        this.messageService.add({
          severity: 'success',
          summary: 'Thông báo',
          detail: 'Xóa thành công',
          life: notiTime
        });
        this.selectedItems = this.selectedItems.filter(item => item.ID !== this.itemToDelete?.ID);
        this.confirmModal.closeModal();
      },
      onError: (message: any) => {
        // this.getOrderList();
        this.visible = !this.visible;
        this.messageService.add({
          severity: 'error',
          summary: 'Xóa thất bại',
          detail: message[0].message,
          life: notiTime
        });
        this.selectedItems = this.selectedItems.filter(item => item.ID !== this.itemToDelete?.ID);
      }
    }
    this.roleStore.deleteRole(req);
  }

  loadColumnsToStorage() {
    var grade = getKeyStorage()?.grdRoles;

    return loadColumnsToStorage(grade, this.defaultColumns);
  }

  onCheckboxChange(changedItem: any) {
    var grade = getKeyStorage()?.grdProducts;

    localStorage.setItem(`${grade}`, JSON.stringify(this.columns));
  }

  onHide($event: any) {
    this.isVisible = $event;
    this.roleStore.setCurrentRole({ key: 'item', value: undefined });

  }

  showModal() {
    this.isVisible = true;
    this.roleStore.setCurrentRole({ key: 'item', value: undefined });
    this.headerTitleDialog = "Tạo vai trò";
  }
}
