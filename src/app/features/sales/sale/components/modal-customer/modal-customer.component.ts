import { AsyncPipe, NgIf, NgStyle } from '@angular/common';
import { Component, EventEmitter, Inject, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AmDialogComponent } from '@hello_nam/ui-sdk';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { AmInputControlComponent } from '@hello_nam/ui-sdk';
import { SearchCategoryRequest } from 'app/core/models/request/sale/category/search-category-request';
import { CreateCustomerReq, CreateCustomerRequest, DeleteCustomerReq, UpdateCustomerReq, UpdateCustomerRequest } from 'app/core/models/request/sale/customer/create-customer-request';
import { UtilService } from 'app/core/services/util.service';
import { CategoryStore } from 'app/core/stores/category.store';
import { CustomerStore } from 'app/core/stores/customer.store';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { MessageService } from 'primeng/api';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { SelectModule } from 'primeng/select';
import { combineLatest, Observable } from 'rxjs';
import { HddtStore } from 'app/core/stores/hddt.store';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { AmTextareaControlComponent } from '@hello_nam/ui-sdk';
import { AuthService } from 'app/core/services/api/auth.service';
import { LoadingService } from 'app/core/services/loading.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { ToastModule } from 'primeng/toast';
import { notiTime } from '@shared/utils/utils';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { Router } from '@angular/router';
import { CustomerCategoryModalComponent } from 'app/features/sales/category/customer-category/customer-category-modal/customer-category-modal.component';

@UntilDestroy()
@Component({
  selector: 'app-modal-customer',
  imports: [CustomerCategoryModalComponent, AmDialogComponent, NgStyle, AmTextareaControlComponent, ConfirmModalComponent, IconFieldModule, NgIf, InputIconModule, NgIf, AsyncPipe, ToastModule, SelectModule, IconFieldModule, AmButtonComponent, AmInputControlComponent, ReactiveFormsModule, FormsModule],
  templateUrl: './modal-customer.component.html',
  styleUrl: './modal-customer.component.css'
})
export class ModalCustomerComponent implements OnInit {
  @ViewChild('confirmModal') confirmModal!: ConfirmModalComponent;
  @ViewChild('confirmModaDelete') confirmModaDelete!: ConfirmModalComponent;
  @Input() isVisible: boolean = false;
  @Input() isReload: boolean = false;
  @Input() isDelete: boolean = false;
  // @Input() fns: any;
  @Output() onClose = new EventEmitter<void>();
  @Output() onSearchData = new EventEmitter<void>();
  @Output() onSearchDataUpdate = new EventEmitter<void>();
  @Input() headerTitle: string = "";
  content: string = "Bạn có chắc chắn muốn thêm mới khách hàng này không?";
  currentCustomer: any;
  customerForm: FormGroup;
  dataKeyGaimVm$: Observable<any>;
  status: string = '';
  isVisibleV1: boolean = false;
  dataCategoryVm$: Observable<any>;
  dialogStyle = {
    width: '50rem'
  }
  error: string = "";
  groups = [
    { id: 1, name: 'Quần áo', value: 1 },
    { id: 2, name: 'Rau củ', value: 2 },
    { id: 3, name: 'Đồ ăn vặt', value: 3 },
  ]
  userId: any;
  isMobile: boolean = window.innerWidth <= 768;
  isCreateModule: boolean = false;
  fns: any = {
    isCreate: true,
    isDetail: true,
    isDelete: true,
    isUpdate: true,
    isUpdateCreateOrder: true,
    isCreateOrder: true,
  }

  routes = {
    isCreate: '/customer/create',
    isDetail: '/customer/getbyid',
    isDelete: '/customer/delete',
    isUpdate: '/customer/update',
    isUpdateCreateOrder: '/customer/update/order',
    isCreateOrder: '/customer/create/order'
  };


  fnsCategory: any = {
    isSearch: true,
    isCreate: true,
    isDetail: true,
    isDelete: true,
    isUpdate: true,
  }
  routesCategory = {
    isSearch: '/category',
    isCreate: '/category/create',
    isDetail: '/category/getbyid',
    isDelete: '/category/delete',
    isUpdate: '/category/update',
  };



  isVisibleCategoryModal: boolean = false;
  headerTitleDialogCategoryModal: string = "";
  constructor(
    private fb: FormBuilder,
    private keygaimStore: KeygaimStore,
    private utilService: UtilService,
    private messageService: MessageService,
    private categoryStore: CategoryStore,
    private customerStore: CustomerStore,
    private hddtStore: HddtStore,
    private authService: AuthService,
    private createOrderStore: CreateOrderStore,
    private router: Router,
    @Inject(LoadingService) private loadingService: LoadingService,


  ) {

    if (this.router.url.includes('sale/create')) {
      this.isCreateModule = true;
    }

    this.keygaimStore.getConfigSuDung("SUDUNGMANHOM");
    this.fns = this.authService.checkPermissions(this.routes);
    // Nếu đang ở màn order (không phải trang quản lý customer thuần)
// thì luôn cho phép tạo/sửa customer
const isOrderContext = this.router.url.includes('order-test') || 
                       this.router.url.includes('sale/create') ||
                       this.router.url.includes('pay-test');

if (isOrderContext) {
  this.fns = {
    ...this.fns,
    isCreate: true,
    isUpdate: true,
    isUpdateCreateOrder: true,
    isCreateOrder: true,
  };
}
    this.fnsCategory = this.authService.checkPermissions(this.routesCategory);

    this.customerForm = this.fb.group({
      maKh: [""],
      tenKh: ["", Validators.required],
      mstKh: ["", [Validators.pattern(/^(?:\d{10}|\d{12}|\d{10}-\d{3})$/)]],
      nhom: ["", Validators.required],
      cccdKh: ["", Validators.pattern(/^\d{12}$/)],
      phoneKh: ["", Validators.pattern(/^\d{10}$/)],
      addressKh: [""],
      emailKh: ["", Validators.pattern("^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\\.[a-zA-Z0-9-]+)*$")],
      madvqhns: [""],
      id: [""],
      representative: [""]
    });

    this.dataKeyGaimVm$ = this.keygaimStore.dataKeygaimVm$;
    this.dataCategoryVm$ = this.categoryStore.dataCategoryVm$;

    this.keygaimStore.suDungMa$.pipe(untilDestroyed(this)).subscribe(item => {
      if (item?.SuDungMa == "0") {

        const control = this.customerForm.get('maKh');
        if (control) {
          control.addValidators(Validators.required);
          control.updateValueAndValidity();
        }
      }
    })
  }

  ngOnInit(): void {
    const current = this.customerForm?.value || {}; // Lấy dữ liệu hiện tại nếu có

    this.searchCategoryList();
    this.customerStore.getCurrentCustomer$.pipe(untilDestroyed(this)).subscribe(item => {
      this.currentCustomer = item;
      this.customerForm = this.fb.group({
        maKh: [item != null ? item.MA_VT : ""],
        tenKh: [item != null ? item.TEN_VT : "", Validators.required],
        mstKh: [item != null ? item.MST : "", [Validators.pattern(/^(?:\d{10}|\d{12}|\d{10}-\d{3})$/)]],
        nhom: [item != null ? item.NHOM : "", Validators.required],
        cccdKh: [item != null ? item.SO_CMT : "", Validators.pattern(/^\d{12}$/)],
        phoneKh: [item != null ? item.TEL : "", Validators.pattern(/^\d{10}$/)],
        addressKh: [item != null ? item.DIACHI : ""],
        emailKh: [item != null ? item.EMAIL : "", Validators.pattern("^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\\.[a-zA-Z0-9-]+)*$")],
        madvqhns: [item != null ? item.MDVQHNSach : ""],
        id: [item != null ? item.ID : ""],
        representative: [item != null ? item.LIENHE : ""]
      });

    });

    this.customerStore.getGroupSelected$.pipe(untilDestroyed(this)).subscribe(item => {
      this.customerForm.patchValue({
        nhom: item
      });

    });
    this.getIdUser();
    combineLatest([this.hddtStore.isSave$, this.hddtStore.info$])
      .pipe(untilDestroyed(this))
      .subscribe(([isSave, item]) => {

        if (isSave === true) {
          const current = this.customerForm?.value || {};

          this.customerForm = this.fb.group({
            maKh: [current.maKh],
            nhom: [current.nhom, Validators.required],
            cccdKh: [current.cccdKh, Validators.pattern(/^\d{12}$/)],
            phoneKh: [current.phoneKh, Validators.pattern(/^\d{10}$/)],
            emailKh: [current.emailKh, Validators.pattern("^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\\.[a-zA-Z0-9-]+)*$")],
            madvqhns: [current.madvqhns],
            id: [current.id],
            tenKh: [item?.tennnt || current.tenKh, Validators.required],
            mstKh: [item?.mst || current.mstKh, [Validators.required, Validators.pattern(/^(?:\d{10}|\d{12}|\d{10}-\d{3})$/)]],
            addressKh: [item?.dctsdchi || current.addressKh],
            representative: [current.representative]
          });

          this.hddtStore.setIsSave(false); // reset sau khi dùng
        }
      });
  }

  onHide(event: any) {
    // this.customerForm.reset();
    // if (this.customerForm.value.id != "" && this.customerForm.value.id != null && this.customerForm.value.id != undefined) {
    //   this.customerForm.reset();
    // } else {
    // }
    // this.customerForm.reset();
    this.customerStore.getCurrentCustomer$.pipe(untilDestroyed(this)).subscribe(item => {
      if (item == null) {
        this.customerForm.reset();
      }
    })
    this.onClose.emit(event);
  }

  closeModal(event: any) {
    this.onClose.emit(event);
  }


  onSubmit() {

    if (this.customerForm.invalid) {
      this.utilService.validateAllFields(this.customerForm);
      return;
    }

    var form = this.customerForm;
    if (form.value.id != "" && this.customerForm.value.id != null && this.customerForm.value.id != undefined) {
      const request: UpdateCustomerRequest =
      {
        ID: form.value.id,
        MA_VT: form.value.maKh,
        NHOM: form.value.nhom,
        TEN_VT: (form.value.tenKh),
        MST: form.value.mstKh,
        TEL: form.value.phoneKh,
        DIACHI: (form.value.addressKh),
        EMAIL: form.value.emailKh,
        CCCD: form.value.cccdKh,
        MDVQHNSach: form.value.madvqhns,
        LIENHE: (form.value.representative),
        ID_USER: this.userId
      };

      const req: UpdateCustomerReq = {
        req: request,
        onSuccess: (errorMessage: any) => {
          if (this.isMobile) {
            this.customerStore.setFieldStore({ key: 'customerList', data: [] })
            this.customerStore.setFieldStore({ key: 'isGetAllData', data: false });
            this.createOrderStore.setCustomers();

            this.createOrderStore.setEndCustomerRecord(true);
          }
          this.messageService.add({
            severity: errorMessage[0].severity,
            summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
            detail: errorMessage[0].detail,
            life: notiTime
          });

          if (errorMessage[0].severity != "error") {
            var event: any = false;
            this.onClose.emit(event);
            this.hddtStore.setHddtInfo(null);
          }
          this.confirmModal.closeModal();
          this.onSearchDataUpdate.emit();
          // if (this.isReload) {
          //   window.location.reload();
          // }
        }
      }

      this.customerStore.updateCustomer(req);

    } else {

      const request: CreateCustomerRequest =
      {
        MA_VT: form.value.maKh,
        NHOM: form.value.nhom,
        TEN_VT: (form.value.tenKh),
        MST: form.value.mstKh,
        TEL: form.value.phoneKh,
        DIACHI: (form.value.addressKh),
        EMAIL: form.value.emailKh,
        CCCD: form.value.cccdKh,
        MDVQHNSach: form.value.madvqhns,
        LIENHE: (form.value.representative),
        ID_USER: this.userId
      };

      const req: CreateCustomerReq = {
        req: request,
        onSuccess: (errorMessage: any) => {
          this.messageService.add({
            severity: errorMessage[0].severity,
            summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
            detail: errorMessage[0].detail,
            life: notiTime
          });
          if (errorMessage[0].severity != 'error') {
            var event: any = false;
            this.onClose.emit(event);
            this.customerForm.reset();
            this.hddtStore.setHddtInfo(null);
          }
          this.confirmModal.closeModal();
          this.onSearchData.emit();
          if (this.isReload) {
            window.location.reload();
          }

        }
      }
      this.customerStore.createCustomer(req);

    }
  }

  hasErrorInput(controlName: string, errorName: string): boolean {
    const control = this.customerForm.get(controlName);
    if (control == null) {
      return false;
    }
    return (control.dirty || control.touched) && control.hasError(errorName);
  }

  onAddData() { }

  searchCategoryList() {
    const req: SearchCategoryRequest = {
      PageNumber: 1,
      PageSize: 3000,
      Keyword: "",
      SortBy: "",
      SortDir: "",
      Status: "",
      Type: "KH"
    }
    this.categoryStore.getCategoryList(req);
  }

  searchCategoryListAfterDelete() {
    this.customerForm.setValue({
      ...this.customerForm.value,
      nhom: ''
    })
  }


  onShowModal() {
    this.confirmModaDelete.open();
  }

  openModal() {

    if (this.customerForm.value.id && this.fns['isUpdate'] == false && !this.fns['isUpdateCreateOrder']) {
      this.messageService.add({
        severity: 'error',
        summary: 'Thất bại',
        detail: 'Bạn không có quyền cập nhật khách hàng',
        life: notiTime
      });
      return;
    }

    if (this.customerForm.invalid) {
      this.utilService.validateAllFields(this.customerForm);
      return;
    }
    if (this.customerForm.value.id != "" && this.customerForm.value.id != null && this.customerForm.value.id != undefined) {
      this.content = "Bạn có chắc chắn muốn cập nhật khách hàng này không?";
    } else {
      this.content = "Bạn có chắc chắn muốn tạo mới khách hàng này không?";
    }
    this.confirmModal.open();
  }

  onSearch(field: string) {
    const taxtCode = this.customerForm.get(field)?.value;

    if (!taxtCode || taxtCode.trim() === "") {
      return;
    }

    this.hddtStore.getDetail(taxtCode);

    this.hddtStore.info$.pipe(untilDestroyed(this)).subscribe(item => {
      if (item != null && item?.mst == null) {
        this.error = "Không có dữ liệu"
      }

      if (item?.mst != null) {
        const address = item?.dctsdchi + ", " + (item?.dctstxa != "" ? item?.dctstxa : item?.dctsxaten) + ", " + (item?.dctstinh != "" ? (this.formatTinhTP(item?.dctstinh)) : item?.dctstinhten)

        this.customerForm.get('tenKh')?.setValue(item.tennnt);
        this.customerForm.get('addressKh')?.setValue(address);
        this.status = this.switchStatusMST(item?.tthai);
        this.error = '';
      }
    })
  }

  formatTinhTP(value: any) {
    let Ten_TinhTP = value.toString().replace(/"/g, "");

    if (Ten_TinhTP.includes("Tỉnh")) {
      return Ten_TinhTP;
    } else if (Ten_TinhTP.includes("Thành phố")) {
      return Ten_TinhTP;
    } else if (Ten_TinhTP.includes("TP")) {
      Ten_TinhTP = Ten_TinhTP.replace(/TP\./g, "Thành phố");
      Ten_TinhTP = Ten_TinhTP.replace(/\bTP\b/g, "Thành phố");
      return Ten_TinhTP;
    } else {
      return "Tỉnh " + Ten_TinhTP;
    }
  }

  handleDelete() {
    const orderIds = [this.currentCustomer?.ID];
    const req: DeleteCustomerReq = {
      customerIds: orderIds,
      onSuccess: () => {
        this.onSearchData.emit();
        // this.visible = !this.visible;
        this.onClose.emit();
        this.messageService.add({
          severity: 'success',
          summary: 'Thông báo',
          detail: 'Xóa thành công',
          life: notiTime
        });
        this.confirmModaDelete.closeModal();
      },
      onError: (message: any) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Xóa thất bại',
          detail: message[0].detail,
          life: notiTime
        });
        this.confirmModaDelete.closeModal();

      }
    }
    this.customerStore.deleteCustomer(req);
  }

  switchStatusMST(tt: any) {
    if (tt == "00") {
      return "MST đang hoạt động"
    } else if (tt == "01") {
      return "Mã số thuế ngừng hoạt động và đã hoàn thành thủ tục chấm dứt hiệu lực";
    } else if (tt == "02") {
      return "Mã số thuế đã chuyển cơ quan thuế quản lý";
    } else if (tt == "03") {
      return "Mã số thuế ngừng hoạt động nhưng chưa hoàn thành thủ tục chấm dứt hiệu lực";
    } else if (tt == "04") {
      return "Mã số thuế đang hoạt động (chưa đầy đủ thủ tục cấp Mã số thuế)";
    } else if (tt == "05") {
      return "Mã số thuế tạm ngừng kinh doanh có thời hạn";
    } else if (tt == "06") {
      return "Mã số thuế không hoạt động tại địa chỉ đã đăng ký";
    } else {
      return "Lỗi server"
    }
  }

  getIdUser() {
    this.userId = this.authService.getIdUserFromToken();
  }

  onHideCustomerCategory($event: any) {
    this.isVisibleCategoryModal = false;
  }

  openCategoryModal(type: string, data?: any) {
    if (type == 'add') {
      //kiểm tra quyền thêm mới category
      if (this.fns['isCreate'] == false) {
        this.messageService.add({
          severity: 'error',
          summary: 'Thất bại',
          detail: 'Bạn không có quyền thêm mới danh mục khách hàng',
          life: notiTime
        });
        return;
      }
      this.isVisibleCategoryModal = true;
      this.headerTitleDialogCategoryModal = "Tạo nhóm khách hàng";
      this.categoryStore.setCurrentCategory(null);
    } else if (type == 'edit') {
      if (this.fns['isDetail'] == false) {
        this.messageService.add({
          severity: 'error',
          summary: 'Thất bại',
          detail: 'Bạn không có quyền xem chi tiết danh mục khách hàng',
          life: notiTime
        });
        return;
      }
      this.isVisibleCategoryModal = true;
      this.headerTitleDialogCategoryModal = "Sửa nhóm khách hàng";
      this.categoryStore.getDetailCategory(data?.ID);
    }
  }

  showDropdown($event: any) {

  }
}
