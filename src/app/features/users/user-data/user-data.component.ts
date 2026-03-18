import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BreadcrumbComponent_ } from '@shared/components/breadcrumb/breadcrumb.component';
import { AmButtonComponent,AmCardComponent } from '@hello_nam/ui-sdk';
import { AmCustomMenuComponent } from '@hello_nam/ui-sdk';
import { AmTreetableComponent, TableConfig } from '@hello_nam/ui-sdk';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { checkScreenSize, getKeyStorage, loadColumnsToStorage, notiTime } from '@shared/utils/utils';
import { UserStore } from 'app/core/stores/user.store';
import { CheckboxModule } from 'primeng/checkbox';
import { ToastModule } from 'primeng/toast';
import { Observable } from 'rxjs';
import { UserSearchDataComponent } from "../components/user-search-data/user-search-data.component";
import { UserCreateComponent } from '../components/user-create/user-create.component';
import { DeleteUserReq, SearchUserRequest } from 'app/core/models/request/user/user-search-request';
import { LoadingService } from 'app/core/services/loading.service';
import { MessageService } from 'primeng/api';
import { AuthService } from 'app/core/services/api/auth.service';
import { TooltipModule } from 'primeng/tooltip';
import { UserDataFilterMobileComponent } from './mobile/user-data-filter-mobile/user-data-filter-mobile.component';
import { AuthStore } from 'app/core/stores/auth.store';
import { UserDataMobileComponent } from './mobile/user-data-mobile/user-data-mobile.component';

@Component({
  selector: 'app-user',
  imports: [
    AmTreetableComponent,
    NgIf,
    AsyncPipe,
    FormsModule,
    ReactiveFormsModule,
    ConfirmModalComponent,
    BreadcrumbComponent_,
    NgFor,
    AmCustomMenuComponent,
    CheckboxModule,
    AmButtonComponent,
    AmCardComponent,
    ToastModule,
    UserSearchDataComponent,
    UserCreateComponent,
    UserDataMobileComponent,
    TooltipModule,
    UserDataFilterMobileComponent
  ],
  templateUrl: './user-data.component.html',
  styleUrl: './user-data.component.css'
})
export class UserDataComponent implements OnInit {
  @ViewChild('confirmModal') confirmModal!: ConfirmModalComponent;

  page = 1;
  pageSize = 100;
  formSearchValue: any;
  type: string = "";
  dataUserVm$: Observable<any>;
  isVisible: boolean = false;
  headerTitleDialog: string = "";
  selectedItems: any;
  itemToDelete: any;
  columns: any = [
  ]
  tableConfig: TableConfig = {
  };
  isMobile: boolean = false;

  isVisibleModal: boolean = false;
  defaultColumns = [
    { id: 0, title: '', isShow: true, className: 'cell-checkbox', field: 'demo' },
    { id: 1, title: 'Tên đăng nhập', isShow: true, className: 'cell-username', field: 'USERNAME' },
    { id: 2, title: 'Họ và tên', isShow: true, className: 'cell-name', field: 'FULLNAME' },
    { id: 4, title: 'Điện thoại', isShow: true, className: 'cell-phone-user', field: 'DIEN_THOAI' },
    { id: 3, title: 'Email', isShow: true, className: 'cell-email', field: 'Email' },
    { id: 5, title: 'Vai trò', isShow: true, className: 'cell-auto', field: 'Roles' },
  ];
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

  constructor(private authStore:AuthStore,private userStore: UserStore, private loadingService: LoadingService, private messageService: MessageService, private authService: AuthService) {
    this.dataUserVm$ = this.userStore.dataUserVm$;
    this.fns = this.authService.checkPermissions(this.routes);
    this.authStore.setTimeout("order");
  }

  ngOnInit(): void {
    this.isMobile = checkScreenSize();

    this.columns = this.loadColumnsToStorage();
    this.tableConfig = {
      columns: this.columns,
    }

    this.getList();
  }


  getList() {
    this.loadingService.show();
    const userReq: SearchUserRequest = {
      Keyword: this.formSearchValue ?? "",
      PageNumber: this.page,
      PageSize: this.pageSize,
      Status: "",
      SortBy: "",
      SortDir: "",
      Type: this.type,
    }
    this.userStore.getUserListModule(userReq);
    this.selectedItems = [];

    this.loadingService.hide();
  }


  loadColumnsToStorage() {
    var grade = getKeyStorage()?.grdUsers;

    return loadColumnsToStorage(grade, this.defaultColumns, true);
  }


  showModal() {
    this.isVisible = true;
    this.headerTitleDialog = "Tạo người dùng"
    this.userStore.setCurrentUser(null);
  }

  handleDelete() {
    const ids = [this.itemToDelete?.U_ID];
    const req: DeleteUserReq = {
      userIds: ids,
      onSuccess: () => {
        this.getList();
        this.messageService.add({
          severity: 'success',
          summary: 'Thông báo',
          detail: 'Xóa thành công',
          life: notiTime
        });
        this.selectedItems = [];
        this.confirmModal.closeModal();
      },
      onError: (message: string) => {
        // this.getOrderList();
        this.messageService.add({
          severity: 'error',
          summary: 'Xóa thất bại',
          detail: message,
          life: notiTime
        });
        this.selectedItems = []
      }
    }
    this.userStore.delete(req);
  }

  onShowModal(data: any) {
    var item = data.node.data;
    this.itemToDelete = item;
    this.confirmModal.open();
  }

  goToDetail(item: any) {
    var data = item.node.data;
    this.headerTitleDialog = "Sửa người dùng";
    this.userStore.getDetailUser(data.U_ID);
    this.isVisible = true;
  }

  onCheckboxChange(item: any) {
    var grade = getKeyStorage()?.grdUsers;

    localStorage.setItem(`${grade}`, JSON.stringify(this.columns));
  }

  doFilter($event: any) {
    this.type = $event.filterByType.value;
    this.formSearchValue = $event.searchText;
    this.getList();
  }

  onHide($event: any) {
    this.isVisible = $event;
  }

  onSelectNode($event: any) {
    this.selectedItems = [$event];
  }

  showPopupFilter() {
    this.isVisibleModal = !this.isVisibleModal;
  }

  onCloseModalMobile() {
    this.isVisibleModal = false;
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.isMobile = checkScreenSize();
  }
}
