import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { Component, DestroyRef, HostListener, inject, Inject, ViewChild } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AmButtonComponent, TableConfig } from '@hello_nam/ui-sdk';
import { AmCustomMenuComponent } from '@hello_nam/ui-sdk';
import { AmPaginationComponent } from '@hello_nam/ui-sdk';
import { AmTableComponent_,  } from '@shared/components/table/am-table/am-table.component';
import { checkScreenSize, getKeyStorage, loadColumnsToStorage, notiTime } from '@shared/utils/utils';
import { SearchProductRequest } from 'app/core/models/request/sale/search-product-request';
import { LoadingService } from 'app/core/services/loading.service';
import { CusStorageManager } from 'app/core/services/storage.service';
import { ProductStore } from 'app/core/stores/product.store';
import { MessageService } from 'primeng/api';
import { CardModule } from 'primeng/card';
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { PaginatorState } from 'primeng/paginator';
import { ToastModule } from 'primeng/toast';
import { firstValueFrom, Observable } from 'rxjs';
import { ProductSearchDataComponent } from '../components/product-search-data/product-search-data.component';
import { ProductCreateModalComponent } from '../components/product-create-modal/product-create-modal.component';
import { AmCardComponent } from '@hello_nam/ui-sdk';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { DeleteProductEffectParams } from 'app/core/models/request/sale/product/create-product-request';
import { BreadcrumbComponent_ } from '@shared/components/breadcrumb/breadcrumb.component';
import { AuthService } from 'app/core/services/api/auth.service';
import { TooltipModule } from 'primeng/tooltip';
import { ProductDataFilterMobileComponent } from './mobile/product-data-filter-mobile/product-data-filter-mobile.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { AuthStore } from 'app/core/stores/auth.store';
import { ProductDataMobileComponent } from './mobile/product-data-mobile/product-data-mobile.component';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

@UntilDestroy()
@Component({
  selector: 'app-product-data',
  imports: [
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
    NgIf,
    ProductSearchDataComponent,
    ProductCreateModalComponent,
    AmCardComponent,
    ConfirmModalComponent,
    BreadcrumbComponent_,
    TooltipModule,
    ProductDataFilterMobileComponent,
    ProductDataMobileComponent
  ],
  templateUrl: './product-data.component.html',
  styleUrl: './product-data.component.css'
})
export class ProductDataComponent {
  @ViewChild('confirmModal') confirmModal!: ConfirmModalComponent;
  @ViewChild('pg') paginator!: AmPaginationComponent;

  destroyRef = inject(DestroyRef)
  headerTitleDialog: string = "Tạo hàng hóa"
  isVisible: boolean = false;
  dataProductVm$: Observable<any>;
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

  isMobile: boolean = false;

  isVisibleModal: boolean = false;

  isGTGTAttr: boolean = false;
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
  isHKD = CusStorageManager.getFromSessionStorage(getKeyStorage()?.mauHd!)!.SHOP_MAUSO == '1' ? false : true;
  //server nếu change default column thì ra tín hiệu để client gọi lệnh reset all clear đi hẳn
  defaultColumns = [
    { id: 0, title: 'Ảnh', isShow: false, className: 'cell-anh-product', type: 'image', field: 'IMAGE' },
    { id: 1, title: 'Nhóm', isShow: true, className: 'cell-nhom-product', field: 'NHOM' },
    { id: 2, title: 'Mã', isShow: true, className: 'cell-ma-product', field: 'MA_VT' },
    { id: 3, title: 'Tên', isShow: true, className: 'cell-autoproduct', field: 'TEN_VT' },
    { id: 4, title: 'ĐVT', isShow: true, className: 'cell-dvt', field: 'DV_TINH' },
    { id: 5, title: 'Đơn giá', isShow: true, className: 'cell-total', field: 'DON_GIA', type: 'money' },
    { id: 6, title: 'Ghi chú', isShow: false, className: 'cell-ghichu', field: 'GHICHU' },
    { id: 7, title: 'Thuế %', isHide: this.isHKD, isShow: CusStorageManager.getFromSessionStorage(getKeyStorage()?.mauHd!)?.SHOP_MAUSO == '1' ? true : false, field: 'THUE_VAT', className: 'cell-tinhchat' },
    { id: 8, title: 'Không giảm 20% VAT', isHide: !this.isHKD, isShow: CusStorageManager.getFromSessionStorage(getKeyStorage()?.mauHd!)?.SHOP_MAUSO == '1' ? false : true, field: 'NOT_THUE20', className: 'cell-khonggiam20', type: 'checkbox' },
    { id: 9, title: 'Dịch vụ', isShow: true, field: 'HANGHOA_DICHVU', className: 'cell-tinhchat', type: 'checkbox' },
  ];

  constructor(
    private productStore: ProductStore,
    private router: Router,
    private messageService: MessageService,
    private authService: AuthService,
    private keygaimStore: KeygaimStore,
    private authStore: AuthStore,
    @Inject(LoadingService) private loadingService: LoadingService
  ) {
    // this.authStore.setTimeout("order");
    this.authStore.setTimeout("order");
    this.keygaimStore.getConfigMauKyHieu("MAUKIHIEU_HOADON");

    this.dataProductVm$ = this.productStore.productVm$;
    this.fns = this.authService.checkPermissions(this.routes);
  }

  async ngOnInit() {

    this.isMobile = checkScreenSize();
    // await this.isGTGT();
    this.getList();
    this.columns = this.loadColumnsToStorage();

    // this.columns = [];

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
    const productReq: SearchProductRequest = {
      Keyword: this.formSearchValue ?? "",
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
      Year: this.year ?? new Date().getFullYear(),
      IsGetQd: false
    }
    this.selectedItems = []
    this.productStore.getProductList(productReq);

    this.loadingService.hide();
  }

  getListAfterCreate() {
    this.loadingService.show();
    const productReq: SearchProductRequest = {
      Keyword: this.formSearchValue ?? "",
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
      Year: this.year ?? new Date().getFullYear(),
      IsGetQd: false,
      IsSortById: true
    }
    this.selectedItems = []
    this.productStore.getProductList(productReq);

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
    this.headerTitleDialog = "Sửa hàng hóa";
    this.productStore.getDetailProduct(item.ID);
    this.isVisible = true;
    // void this.router.navigate(['product', 'detail', item?.ID]);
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

  handleDeleteOrder() {
    const iđs = [this.itemToDelete?.ID];
    const req: DeleteProductEffectParams = {
      year: new Date().getFullYear(),
      productIds: iđs,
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
        this.selectedItems = this.selectedItems.filter(item => item.ID !== this.itemToDelete?.ID);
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
      }
    }
    this.productStore.deleteProduct(req);
  }



  async autoBack() {
    var data = await firstValueFrom(this.productStore.getProductList$);
    if (data?.length == 1 && data?.find((item: any) => item?.ID == this.itemToDelete?.ID)) {
      this.page = this.page - 1;
    }
  }

  loadColumnsToStorage() {
    const grade = getKeyStorage()?.grdProducts;

    return loadColumnsToStorage(grade, this.defaultColumns);
  }

  onCheckboxChange(changedItem: any) {
    var grade = getKeyStorage()?.grdProducts;

    localStorage.setItem(`${grade}`, JSON.stringify(this.columns));
  }

  onHide($event: any) {
    this.isVisible = $event;
    this.productStore.setCurrentProduct({ key: 'groupSelected', value: "" });

  }

  showModal() {
    this.isVisible = true;
    this.headerTitleDialog = "Tạo hàng hóa";
    this.productStore.setCurrentProduct({ key: 'item', value: undefined });
    this.productStore.setCurrentProduct({ key: 'groupSelected', value: this.filterByGroup });
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.isMobile = checkScreenSize();
  }

  showPopupFilter() {
    this.isVisibleModal = !this.isVisibleModal;
  }

  onCloseModalMobile() {
    this.isVisibleModal = false;
  }

  async isGTGT() {
    var isRun = false;
    var mau = getKeyStorage()?.mauHd;
    const grade = getKeyStorage()?.grdProducts;

    let mauHd = CusStorageManager.getFromLocalStorage(`${mau}`);
    const grdSales = CusStorageManager.getFromLocalStorage(`${grade}`);

    this.keygaimStore.mauKiHieu$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(item => {

      if (item != null && !isRun) {
        mauHd = item?.SHOP_MAUSO;
        if (mauHd != null || mauHd != undefined) {
          if (JSON.parse(mauHd) == "1") {
            this.isGTGTAttr = true;
          } else {
            this.isGTGTAttr = false;
          }
        } else {
          this.isGTGTAttr = false;
        }
        this.columns = this.loadColumnsToStorage();
        this.tableConfig = {
          isSortIconColumn: false,
          isCheckbox: true,
          columns: this.columns,
          isCaption: true,
          showGridlines: true,
          isShowIcon: true,
        }

        isRun = true;
      }

    })

  }

}
