import { AsyncPipe, NgIf } from '@angular/common';
import { Component, EventEmitter, Inject, Input, Output, ViewContainerRef } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AmDialogComponent } from '@hello_nam/ui-sdk';
import { AmInputControlComponent } from '@hello_nam/ui-sdk';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { SearchCategoryRequest } from 'app/core/models/request/sale/category/search-category-request';
import { UtilService } from 'app/core/services/util.service';
import { CategoryStore } from 'app/core/stores/category.store';
import { CustomerStore } from 'app/core/stores/customer.store';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { MessageService } from 'primeng/api';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { SelectModule } from 'primeng/select';
import { Observable } from 'rxjs';
import { HddtStore } from 'app/core/stores/hddt.store';
import { AmTextareaControlComponent } from '@hello_nam/ui-sdk';
import { AuthService } from 'app/core/services/api/auth.service';
import { LoadingService } from 'app/core/services/loading.service';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AmCheckboxControlComponent } from '@hello_nam/ui-sdk';
import { notiTime } from '@shared/utils/utils';

@UntilDestroy()
@Component({
  selector: 'app-extrainfo-customer',
  imports: [AmDialogComponent, AmTextareaControlComponent,AmCheckboxControlComponent, IconFieldModule, NgIf, InputIconModule, NgIf, AsyncPipe, SelectModule, IconFieldModule, AmButtonComponent, AmInputControlComponent, ReactiveFormsModule, FormsModule],
  templateUrl: './extrainfo-customer.component.html',
  styleUrl: './extrainfo-customer.component.css'
})
export class ExtrainfoCustomerComponent {
  @Input() isVisible: boolean = false;
  // @Input() fns: any;
  @Output() onClose = new EventEmitter<void>();
  @Output() onSearchData = new EventEmitter<void>();
  @Input() headerTitle: string = "";
  content: string = "Bạn có chắc chắn muốn thêm khách hàng này không?";

  customerForm: FormGroup;
  dataKeyGaimVm$: Observable<any>;
  status: string = '';
  isVisibleV1: boolean = false;
  isMobile: boolean = window.innerWidth <= 768;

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
  customerMst:string = "";
  constructor(
    private fb: FormBuilder,
    private keygaimStore: KeygaimStore,
    private utilService: UtilService,
    private messageService: MessageService,
    private categoryStore: CategoryStore,
    private customerStore: CustomerStore,
    private hddtStore: HddtStore,
    private createOrderStore: CreateOrderStore,
    private router: Router,
    private authService: AuthService,
    private view: ViewContainerRef,
    @Inject(LoadingService) private loadingService: LoadingService,


  ) {
    this.keygaimStore.getConfigSuDung("SUDUNGMANHOM");
    this.fns = this.authService.checkPermissions(this.routes);

    this.customerForm = this.fb.group({
      tenKh: ["", Validators.required],
      cccdKh: ["", Validators.pattern(/^\d{12}$/)],
      tennmua: [""],
      phoneKh: ["",Validators.pattern(/^\d{10}$/)],
      addressKh: [""],
      emailKh: ["",Validators.pattern("^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\\.[a-zA-Z0-9-]+)*$")],
      deliveryAddress: [""],
      isTenDvhd: [false],
    });

    this.dataKeyGaimVm$ = this.keygaimStore.dataKeygaimVm$;
    this.dataCategoryVm$ = this.categoryStore.dataCategoryVm$;


  }

  ngOnInit(): void {
    this.loadData();
  }

  onHide(event: any) {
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

    const request: any =
    {
      TEN_VT: form.value.tenKh,
      TEL: form.value.phoneKh,
      DIA_CHI: form.value.addressKh,
      SO_CCCD: form.value.cccdKh,
      DAI_DIEN: form.value.tennmua,
      EMAIL: form.value.emailKh,
      DIA_CHI_NHAN: form.value.deliveryAddress,
      ISHIEN_THITENDV: form.value.isTenDvhd
    };

    // if (checkScreenSize()) {
    //   //mobile
    //   this.createOrderStore.selectExtraCustomerToTabInMobile(request);

    //   this.messageService.add({
    //     severity: 'success',
    //     summary: 'Thông báo',
    //     detail: 'Cập nhật thành công',
    //     life: 1300
    //   });
    //   this.onClose.emit();
    //   // this.customerForm.reset();
    //   // this.hddtStore.setHddtInfo(null);
    //   this.confirmModal.closeModal();
    // } else {
    // }
    const req: any = {
      req: request,
    }

    this.createOrderStore.saveExtraCustomer(req);

    // this.messageService.add({
    //   severity: 'success',
    //   summary: 'Thông báo',
    //   detail: 'Cập nhật thành công',
    //   life: 1300
    // });
    this.onClose.emit();
    this.customerForm.reset();
    this.hddtStore.setHddtInfo(null);
    // this.confirmModal.closeModal();
    this.createOrderStore.getCurrentCart();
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

  openModal() {

    if (this.customerForm.value.id != "" && this.fns['isUpdate'] == false) {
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

    this.content = "Bạn có chắc chắn muốn cập nhật thông tin khách hàng trên đơn hàng này không?";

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
        const address = item?.dctsdchi + ", " + (item?.dctstxa != "" ? item?.dctstxa : item?.dctsxaten) + ", " + (item?.dctstinh != "" ? item?.dctstinh : item?.dctstinhten)

        this.customerForm.get('tenKh')?.setValue(item.tennnt);
        this.customerForm.get('addressKh')?.setValue(address);
        this.status = this.switchStatusMST(item?.tthai);
        this.error = '';
      }
    })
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

  changeUser() {
    this.router.navigate(['/sale/create/search-customer']);
  }

  loadData() {
    // if (checkScreenSize()) {
    //   this.createOrderStore.getExtraCustomerInMobile$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(cus => {

    //     this.customerForm = this.fb.group({
    //       tenKh: [cus != null ? cus.TEN_VT : "", Validators.required],
    //       cccdKh: [cus != null ? cus.SO_CCCD : "", Validators.pattern(/^\d{12}$/)],
    //       tennmua: [cus != null ? cus.DAI_DIEN : ""],
    //       phoneKh: [cus != null ? cus.TEL : ""],
    //       addressKh: [cus != null ? cus.DIA_CHI : ""],
    //       emailKh: [cus != null ? cus.EMAIL : ""],
    //     });
    //   })
    // }
    // else {
    this.createOrderStore.getExtraCustomer$.pipe(untilDestroyed(this)).subscribe(item => {

      this.customerForm = this.fb.group({
        tenKh: [item != null ? item.TEN_VT : "", Validators.required],
        cccdKh: [item != null ? item.SO_CCCD : "", Validators.pattern(/^\d{12}$/)],
        tennmua: [item != null ? item.DAI_DIEN : ""],
        phoneKh: [item != null ? item.TEL : "",Validators.pattern(/^\d{10}$/)],
        addressKh: [item != null ? item.DIA_CHI : ""],
        emailKh: [item != null ? item.EMAIL : "",Validators.pattern("^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\\.[a-zA-Z0-9-]+)*$")],
        deliveryAddress: [item != null ? item.DIA_CHI_NHAN : ""],
        isTenDvhd: [item!=null?item?.ISHIEN_THITENDV:false],
      });
      this.customerMst = item?.MST??"";
    })
    // }
  }
}
