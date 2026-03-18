import { Component, HostListener, Inject, ViewChild } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AmCustomMenuComponent, TableConfig } from '@hello_nam/ui-sdk';
import { AmPaginationComponent } from '@hello_nam/ui-sdk';
import { AmTableComponent_,  } from '@shared/components/table/am-table/am-table.component';
import { checkScreenSize, getKeyStorage, loadColumnsToStorage, notiTime } from '@shared/utils/utils';
import { SearchCustomerRequest } from 'app/core/models/request/sale/search-customer-request';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { LoadingService } from 'app/core/services/loading.service';
import { CustomerStore } from 'app/core/stores/customer.store';
import { MessageService } from 'primeng/api';
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { PaginatorState } from 'primeng/paginator';
import { ToastModule } from 'primeng/toast';
import { firstValueFrom, Observable } from 'rxjs';
import { CardModule } from 'primeng/card';
import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { CustomerSearchDataComponent } from '../components/customer-search-data/customer-search-data.component';
import { ModalCustomerComponent } from '../../sale/components/modal-customer/modal-customer.component';
import { AmCardComponent } from '@hello_nam/ui-sdk';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { BreadcrumbComponent_ } from '@shared/components/breadcrumb/breadcrumb.component';
import { DeleteCustomerReq } from 'app/core/models/request/sale/customer/create-customer-request';
import { AuthService } from 'app/core/services/api/auth.service';
import { CustomerDataFilterMobileComponent } from './mobile/customer-data-filter-mobile/customer-data-filter-mobile.component';
import { TooltipModule } from 'primeng/tooltip';
import { CustomerDataMobileComponent } from './mobile/customer-data-mobile/customer-data-mobile.component';
import { AuthStore } from 'app/core/stores/auth.store';

@Component({
  selector: 'app-customer-data',
  imports:
    [
      ToastModule,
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
      TooltipModule,
      NgIf,
      CustomerSearchDataComponent,
      ModalCustomerComponent,
      AmCardComponent,
      ConfirmModalComponent,
      BreadcrumbComponent_,
      CustomerDataFilterMobileComponent,
      TooltipModule,
      CustomerDataMobileComponent
    ],
  templateUrl: './customer-data.component.html',
})
export class CustomerDataComponent {
  @ViewChild('pg') paginator!: AmPaginationComponent;
  @ViewChild('confirmModal') confirmModal!: ConfirmModalComponent;
  isMobile: boolean = false;
  dataCustomerVm$: Observable<any>;
  isVisible: boolean = false;
  page = 1;
  pageSize = 10;
  formSearchValue: any;

  headerTitleDialog: string = "Tạo mới khách hàng"

  filterByType: any = "TEN_KH";
  filterByGroup: any = "";
  first: any = 0;
  rows: any = 10;

  year: any;

  selectedItems: any[] = [];
  itemToDelete: any;

  columns: any = [

  ]

  check: boolean = true;


  visible: boolean = false;

  tableConfig: TableConfig = {

  };

  isVisibleSearchMobile: boolean = false;
  userId: any;
  defaultColumns = [
    { id: 1, title: 'Nhóm', isShow: true, className: 'cell-nhom-customer', field: 'NHOM' },
    { id: 2, title: 'Mã', isShow: true, className: 'cell-ma-customer', field: 'MA_VT' },
    { id: 3, title: 'Tên', isShow: true, className: 'cell-autohd', field: 'TEN_VT' },
    { id: 4, title: 'Mã số thuế', isShow: true, className: 'cell-mst', field: 'MST' },
    { id: 5, title: 'Số CCCD', isShow: true, className: 'cell-socccd', field: 'SO_CMT' },
    { id: 6, title: 'Điện thoại', isShow: true, className: 'cell-phone', field: 'TEL' },
    { id: 7, title: 'Địa chỉ', isShow: true, className: 'cell-diachi', field: 'DIACHI' },
    { id: 8, title: 'Đại diện', isShow: false, className: 'cell-email', field: 'LIENHE' },
    { id: 9, title: 'Email', isShow: false, className: 'cell-email', field: 'EMAIL' },
    { id: 10, title: 'Mã đơn vị QHNS', isShow: false, className: 'cell-mdvqhns', field: 'MDVQHNSach', },
  ];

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

  constructor(
    private customerStore: CustomerStore,
    private router: Router,
    private messageService: MessageService,
    private authService: AuthService,
    private authStore: AuthStore,
    @Inject(LoadingService) private loadingService: LoadingService
  ) {
    this.dataCustomerVm$ = this.customerStore.customerVm$;
    this.fns = this.authService.checkPermissions(this.routes);
    this.authStore.setTimeout("order");
    this.getIdUser();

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

  getList() {
    this.loadingService.show();
    const customerReq: SearchCustomerRequest = {
      PageNumber: this.page,
      PageSize: this.pageSize,
      Keyword: this.formSearchValue ?? "",
      SortBy: "",
      SortDir: "",
      Status: "",
      typeCustomerId: "",
      CodeCustomer: this.filterByGroup,
      FilterByType: this.filterByType,
      Year: this.year ?? new Date().getFullYear(),
      ID_USER: this.userId,
    }

    this.selectedItems = [];
    this.customerStore.getCustomerList(customerReq);
    this.loadingService.hide();
  }
  
  getListSort() {
    this.loadingService.show();
    const customerReq: SearchCustomerRequest = {
      PageNumber: this.page,
      PageSize: this.pageSize,
      Keyword: this.formSearchValue ?? "",
      SortBy: "",
      SortDir: "",
      Status: "",
      typeCustomerId: "",
      CodeCustomer: this.filterByGroup,
      FilterByType: this.filterByType,
      Year: this.year ?? new Date().getFullYear(),
      ID_USER: this.userId,
      IsSortById: true
    }

    this.selectedItems = [];
    this.customerStore.getCustomerList(customerReq);
    this.loadingService.hide();
  }

  onPageChange(paginatorState: PaginatorState): void {
    this.page = paginatorState.page! + 1 || 1;
    this.pageSize = paginatorState.rows || 10;
    this.getList();
  }

  doFilter(event: any) {
    this.formSearchValue = event.searchText;
    this.filterByType = event.filterByType.value;
    this.filterByGroup = event.filterByGroup != undefined ? event.filterByGroup : "";
    this.year = event.year;
    this.page = 1;
    this.getList();
    if (this.paginator != null) {
      this.paginator.goFirstPage();
    }

  }

  goToDetail(item: any) {
    this.headerTitleDialog = "Sửa thông tin khách hàng";

    this.customerStore.getDetailCustomer(item.ID);
    this.isVisible = true;
    // void this.router.navigate(['customer', 'detail', item?.ID]);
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

  // handleDeleteOrder() {
  //   const orderIds = [this.itemToDelete?.SHOP_ID];
  //   const req: DeleteOrderEffectParams = {
  //     orderIds: orderIds,
  //     onSuccess: () => {
  //       this.getOrderList();
  //       this.visible = !this.visible;
  //       this.messageService.add({
  //         severity: 'success',
  //         summary: 'Thông báo',
  //         detail: 'Xóa thành công',
  //         life: 1000
  //       });
  //       this.selectedItems = this.selectedItems.filter(item => item.SHOP_ID !== this.itemToDelete?.SHOP_ID);
  //     },
  //     onError: (message: string) => {
  //       // this.getOrderList();
  //       this.visible = !this.visible;
  //       this.messageService.add({
  //         severity: 'error',
  //         summary: 'Xóa thất bại',
  //         detail: message,
  //         life: 1000
  //       });
  //       this.selectedItems = this.selectedItems.filter(item => item.SHOP_ID !== this.itemToDelete?.SHOP_ID);
  //     }
  //   }
  //   this.orderStore.deleteOrder(req);
  // }



  loadColumnsToStorage() {
    const grade = getKeyStorage()?.grdCustomers;

    var currentColumns = loadColumnsToStorage(grade, this.defaultColumns);
    const count = currentColumns.filter(x => x.isShow === true).length;
    if (count > 6) {
      //thực hiện lấy item thứ key trong mảng 
      var khItem = currentColumns.find(x => x.id == 3);
      khItem.className = 'cell-kh';
    }

    return currentColumns;
  }


  handleDelete() {
    const orderIds = [this.itemToDelete?.ID];
    const req: DeleteCustomerReq = {
      customerIds: orderIds,
      onSuccess: async () => {
        await this.autoBack();
        this.getList();
        this.visible = !this.visible;
        this.messageService.add({
          severity: 'success',
          summary: 'Thông báo',
          detail: 'Xóa thành công',
          life: notiTime
        });
        this.selectedItems = this.selectedItems.filter(item => item.ID != this.itemToDelete?.ID);
        this.confirmModal.closeModal();
      },
      onError: (message: any) => {
        // this.getOrderList();
        this.visible = !this.visible;
        this.messageService.add({
          severity: 'error',
          summary: 'Xóa thất bại',
          detail: message[0].detail,
          life: notiTime
        });
        this.selectedItems = this.selectedItems.filter(item => item.ID !== this.itemToDelete?.ID);
        this.confirmModal.closeModal();
      }
    }
    this.customerStore.deleteCustomer(req);
  }

  onCheckboxChange(changedItem: any) {
    var grade = getKeyStorage()?.grdCustomers;

    localStorage.setItem(`${grade}`, JSON.stringify(this.columns));
  }

  showModal() {
    this.isVisible = true;
    this.headerTitleDialog = "Tạo mới khách hàng";
    this.customerStore.setCurrentCustomer({ key: 'item', value: undefined });
    this.customerStore.setCurrentCustomer({ key: 'groupSelected', value: this.filterByGroup });

  }

  onHide($event: any) {
    this.isVisible = $event;
  }

  autoCallToTab(id: any) {
    this.customerStore.getCurrentCustomerId$.subscribe(item => {
      if (item != undefined) {
        this.customerStore.getDetailCustomer(item);
        this.customerStore.setCurrentCustomer({ key: 'currentCustomerId', value: undefined })
      }
    });
  }

  async autoBack() {
    var data = await firstValueFrom(this.customerStore.getCustomerList$);
    if (data?.length == 1 && data?.find((item: any) => item?.ID == this.itemToDelete?.ID)) {
      this.page = this.page - 1;
    }
  }

  //hàm tạo signature theo server để gửi lên server
  generateSignature() {
    // function generateSignature(secretKey: string, value: string): string {
    //   // Secret key là plain text (UTF-8)
    //   const key = CryptoJS.enc.Utf8.parse(secretKey);
    //   const data = CryptoJS.enc.Utf8.parse(value);

    //   // Sinh HMAC SHA256
    //   const hash = CryptoJS.HmacSHA256(data, key);

    //   // Trả về Base64 (giống Convert.ToBase64String bên C#)
    //   return CryptoJS.enc.Base64.stringify(hash);
    // }
    // const apiKey = "9d4ca19d-87e7-4abe-a65b-c53c7c00cc87";
    // const secretKey = "Gg6yXkhrAs8WQujGyTQupCLO3kC0L8FrA6H1eYMKat4=";

    // // 1. Tạo thời gian hết hạn (60 phút)
    // const currentTime = Date.now().toString();


    // // 2. Chuỗi message cần ký
    // const message = `${apiKey}|${currentTime}`;

    // return generateSignature(secretKey, message);
  }

  showPopupFilter() {
    this.isVisibleSearchMobile = !this.isVisibleSearchMobile;
  }

  onCloseModalMobile() {
    this.isVisibleSearchMobile = false;
  }
  @HostListener('window:resize', ['$event'])
  onResize() {
    this.isMobile = checkScreenSize();
  }
  getIdUser() {
    const permissions = this.authService.getPermissionsFromToken();

    const routesList = permissions.split(",");
    if (routesList.includes('0')) {
      this.userId = this.authService.getIdUserFromToken();
    }
  }
}
