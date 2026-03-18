import { AsyncPipe, NgClass, NgIf, NgStyle } from '@angular/common';
import { Component, DestroyRef, EventEmitter, HostListener, inject, Input, Output, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { AmCheckboxControlComponent } from '@hello_nam/ui-sdk';
import { AmCheckboxComponent } from '@hello_nam/ui-sdk';
import { AmDialogComponent } from '@hello_nam/ui-sdk';
import { AmInputControlComponent } from '@hello_nam/ui-sdk';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { checkScreenSize, notiTime } from '@shared/utils/utils';
import { uploadPathServer } from 'app/core/constant/constant';
import { SearchCategoryRequest } from 'app/core/models/request/sale/category/search-category-request';
import { SearchDonViTinhRequest } from 'app/core/models/request/sale/donvitinh/create-don-vi-tinh-request';
import { DeleteProductEffectParams, ProductCreate, ProductUpdate } from 'app/core/models/request/sale/product/create-product-request';
import { AuthService } from 'app/core/services/api/auth.service';
import { UtilService } from 'app/core/services/util.service';
import { CategoryStore } from 'app/core/stores/category.store';
import { DonViTinhStore } from 'app/core/stores/donvitinh.store';
import { HddtStore } from 'app/core/stores/hddt.store';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { ProductStore } from 'app/core/stores/product.store';
import { UnitStore } from 'app/core/stores/unit.store';
import { ProductCategoryModalComponent } from 'app/features/sales/category/product-category/product-category-modal/product-category-modal.component';
import { MessageService } from 'primeng/api';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { SelectModule } from 'primeng/select';
import { firstValueFrom, Observable } from 'rxjs';
declare var $: any;

@UntilDestroy()
@Component({
  selector: 'app-product-create-modal',
  imports: [
    NgIf,
    AmDialogComponent,
    AmDialogComponent,
    IconFieldModule,
    NgIf,
    InputIconModule,
    NgIf,
    NgClass,
    AsyncPipe,
    SelectModule,
    IconFieldModule,
    AmButtonComponent,
    AmInputControlComponent,
    ReactiveFormsModule,
    FormsModule,
    NgStyle,
    ConfirmModalComponent,
    AmCheckboxControlComponent,
    AmCheckboxComponent,
    ProductCategoryModalComponent
  ],

  templateUrl: './product-create-modal.component.html',
  styleUrl: './product-create-modal.component.css'
})
export class ProductCreateModalComponent {
  @Input() isVisible: boolean = false;
  @Input() isDelete: boolean = false;
  @Input() fns: any;
  @ViewChild("confirmModal") confirmModal!: ConfirmModalComponent;
  @ViewChild("confirmModalDelete") confirmModalDelete!: ConfirmModalComponent;
  @Output() onClose = new EventEmitter<void>();
  @Output() onSearchData = new EventEmitter<void>();
  @Output() onSearchDataUpdate = new EventEmitter<void>();

  @Input() headerTitle: string = "";
  productForm: FormGroup;
  dataKeyGaimVm$: Observable<any>;
  headerTitleDialogProductCategory: string = "";
  dataDVTVm$: Observable<any>;
  private destroyRef = inject(DestroyRef)
  status: string = '';
  isVisibleV1: boolean = false;
  isVisibleProductCategory: boolean = false;
  dataCategoryVm$: Observable<any>;
  dialogStyle = {
    width: '60rem'
  }
  isMobile: boolean = false;
  content: any;

  error: string = "";
  groups = [
    { id: 1, name: 'Quần áo', value: 1 },
    { id: 2, name: 'Rau củ', value: 2 },
    { id: 3, name: 'Đồ ăn vặt', value: 3 },
  ]

  thueSuats = [
    { id: 2, name: '0%', value: '0%' },
    { id: 3, name: '5%', value: '5%' },
    { id: 4, name: '8%', value: '8%' },
    { id: 5, name: '10%', value: '10%' },
    { id: 1, name: 'KCT', value: 'KCT' },
    { id: 1, name: 'KKKNT', value: 'KKKNT' },
  ]
  isQd: boolean = false;
  valueQd: string = "";
  popUpTitle: any = "";
  isUploadImage: boolean = false;
  currentProduct: any;

  fnsCategory: any = {
    isSearch: true,
    isCreate: true,
    isDetail: true,
    isDelete: true,
    isUpdate: true,
  }
  routes = {
    isSearch: '/category',
    isCreate: '/category/create',
    isDetail: '/category/getbyid',
    isDelete: '/category/delete',
    isUpdate: '/category/update',
  };


  constructor(
    private fb: FormBuilder,
    private keygaimStore: KeygaimStore,
    private utilService: UtilService,
    private messageService: MessageService,
    private categoryStore: CategoryStore,
    private productStore: ProductStore,
    private hddtStore: HddtStore,
    private dvtStore: DonViTinhStore,
    private authService: AuthService,
    private unitStore: UnitStore

  ) {
    this.isMobile = checkScreenSize();


    this.keygaimStore.getConfigSuDung("SUDUNGMANHOM");
    this.keygaimStore.getConfigHTKK("HTKK_PP_TINHTHUE");
    this.productForm = this.fb.group({
      nhom: ["", Validators.required],
      maHH: [""],
      tenHH: ["", Validators.required],
      dvt: ["", Validators.required],
      note: [""],
      salePrice: [""],
      originalPrice: [""],
      thuesuat: [""],
      dichvu: [false],
      NOT_THUE20: [false],
    });

    this.dataKeyGaimVm$ = this.keygaimStore.dataKeygaimVm$;
    this.dataCategoryVm$ = this.categoryStore.dataCategoryVm$;
    this.dataDVTVm$ = this.dvtStore.dataDVTVm$;
    this.fnsCategory = this.authService.checkPermissions(this.routes);

    this.keygaimStore.suDungMa$.subscribe(item => {
      if (item?.SuDungMa == "0") {
        const control = this.productForm.get('maHH');
        if (control) {
          control.addValidators(Validators.required);
          control.updateValueAndValidity();
        }
      }
    })
    this.removeImage();


  }

  async ngOnInit() {
    const current = this.productForm?.value || {};
    this.searchDvtList();
    this.searchCategoryList();
    this.productStore.getCurrentProduct$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(async (item) => {
      this.currentProduct = item;
      this.productForm = this.fb.group({
        maHH: [item != null ? item.MA_VT : ""],
        tenHH: [item != null ? item.TEN_VT : "", Validators.required],
        nhom: [item != null ? item.NHOM : "", Validators.required],
        dvt: [item != null ? item.DV_TINH : "", Validators.required],
        note: [item != null ? item.GHICHU : ""],
        salePrice: [item != null ? item.DON_GIA : ""],
        originalPrice: [item != null ? item.DON_GIA : ""],
        id: [item != null ? item.ID : ""],
        thuesuat: [item != null ? item.THUE_VAT : "KCT"],
        dichvu: [item != null ? item.HANGHOA_DICHVU : false],
        NOT_THUE20: [item != null ? item.NOT_THUE20 : false],
      });

      await this.loadImage(item?.NHOM, item?.MA_VT);

      if (item) {
        this.productForm.get("nhom")?.disable();
      }

      if (item?.DVT_QUYDOI == "True") {
        this.isQd = true;
        this.valueQd = item?.DV_TINH;
        this.productForm.get("dvt")?.disable();
      }
    })

    this.uploadImage();
    this.keygaimStore.getConfigPhienBan("PHIENBAN");
    // this.keygaimStore.htkk$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(x => {
    //   if (x?.HTKK == '1') {
    //     this.isHKD = 
    //   }
    // })
    // combineLatest([this.hddtStore.isSave$, this.hddtStore.info$])
    //   .pipe(takeUntilDestroyed(this.destroyRef))
    //   .subscribe(([isSave, item]) => {

    //     if (isSave === true) {
    //       const current = this.customerForm?.value || {};

    //       this.customerForm = this.fb.group({
    //         maKh: [current.maKh],
    //         nhom: [current.nhom, Validators.required],
    //         cccdKh: [current.cccdKh],
    //         phoneKh: [current.phoneKh],
    //         emailKh: [current.emailKh],
    //         madvqhns: [current.madvqhns],
    //         id: [current.id],
    //         tenKh: [item?.tennnt || current.tenKh, Validators.required],
    //         mstKh: [item?.mst || current.mstKh, Validators.required],
    //         addressKh: [item?.dctsdchi || current.addressKh],
    //         representative: [""]
    //       });

    //       this.hddtStore.setIsSave(false); // reset sau khi dùng
    //     }
    //   });
    this.productStore.getGroupSelected$.pipe(untilDestroyed(this)).subscribe(item => {
      this.productForm.patchValue({
        nhom: item
      });

    });
  }


  onHide(event: any) {
    this.removeImage();
    this.onClose.emit(event);
  }

  closeModal(event: any) {
    this.removeImage();
    this.onClose.emit(event);
  }


  onSubmit() {

    if (this.productForm.invalid) {
      this.utilService.validateAllFields(this.productForm);
      return;
    }

    var form = this.productForm;

    if (form.value.id) {
      const request: ProductUpdate =
      {
        ID: form.value.id,
        MA_VT: form.value.maHH,
        NHOM: form.value.nhom,
        TEN_VT: form.value.tenHH,
        DV_TINH: form.value.dvt ?? this.valueQd,
        DON_GIA: form.value.salePrice,
        GHICHU: form.value.note ?? "",
        THUE_VAT: form.value.thuesuat,
        IS_DICHVU: form.value.dichvu,
        NOT_THUE20: form.value.NOT_THUE20 ?? false
      };

      const $fileInput = $("#productImage");
      const formData = new FormData();

      // append các field trong object
      for (const key in request) {
        if (request.hasOwnProperty(key)) {
          formData.append(key, (request as any)[key]);
        }
      }

      const fileInput = $fileInput[0] as HTMLInputElement;

      var selectedFile = null;
      if (fileInput && fileInput.files && fileInput.files.length > 0) {
        selectedFile = fileInput.files[0];
      }

      if (selectedFile != null) {
        formData.append("Image", selectedFile);
      } else {
        const $fileInput = $("#uploadImage").attr("src");
        if ($fileInput == "" || $fileInput == undefined || $fileInput == null) {
          formData.append("isRemove", "null");
        }
      }

      const req = {
        req: formData,
        id: form.value.id,
        onSuccess: (errorMessage: any) => {
          if (this.isMobile) {
            this.productStore.setFieldStore({ key: 'productList', data: [] })
            this.productStore.setFieldStore({ key: 'isGetAll', data: false });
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
          this.removeImage();
          this.onSearchDataUpdate.emit()
        }
      }
      this.productStore.updateProductImage(req);

    } else {

      const request: ProductCreate =
      {
        MA_VT: form.value.maHH ?? "",
        NHOM: form.value.nhom,
        TEN_VT: form.value.tenHH,
        DV_TINH: form.value.dvt,
        DON_GIA: form.value.salePrice,
        GHICHU: form.value.note ?? "",
        THUE_VAT: form.value.thuesuat ?? "",
        IS_DICHVU: form.value.dichvu,
        NOT_THUE20: form.value.NOT_THUE20 ?? false
      };

      const $fileInput = $("#productImage");
      const formData = new FormData();

      // append các field trong object
      for (const key in request) {
        if (request.hasOwnProperty(key)) {
          formData.append(key, (request as any)[key]);
        }
      }

      const fileInput = $fileInput[0] as HTMLInputElement;

      var selectedFile = null;
      if (fileInput && fileInput.files && fileInput.files.length > 0) {
        selectedFile = fileInput.files[0];
      }

      if (selectedFile != null) {
        formData.append("Image", selectedFile);
      }

      const req = {
        req: formData,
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
            this.productForm.reset();
            this.hddtStore.setHddtInfo(null);
          }
          this.confirmModal.closeModal();
          this.removeImage();
          this.onSearchData.emit()

        }
      }

      this.productStore.createProductImage(req);
    }
  }

  hasErrorInput(controlName: string, errorName: string): boolean {
    const control = this.productForm.get(controlName);
    if (control == null) {
      return false;
    }
    return (control.dirty || control.touched) && control.hasError(errorName);
  }

  onAddData() { }

  searchCategoryList() {
    // let version = '';
    // this.keygaimStore.phienban$.pipe(untilDestroyed(this)).subscribe(item => {
    //   version = item;
    //   if (item) {

    //   }
    // });
    const req: SearchCategoryRequest = {
      PageNumber: 1,
      PageSize: 3000,
      Keyword: "",
      SortBy: "",
      SortDir: "",
      Status: "",
      Type: "SP"
    }
    this.categoryStore.getCategoryList(req);

  }

  searchCategoryListAfterDelete() {
    this.productForm.setValue({ ...this.productForm.value, nhom: "" });
  }


  searchDvtList() {
    const req: SearchDonViTinhRequest = {
      PageNumber: 1,
      PageSize: 3000,
      Keyword: "",
      SortBy: "",
      SortDir: "",
      Status: "",
      Type: ""
    };
    this.dvtStore.getDonViTinhList(req);
  }

  openModal(isOpen: boolean) {
    this.isVisibleV1 = isOpen;
  }

  close(value: any) {
    this.isVisibleV1 = value;
  }

  showPopup() {
    if (this.productForm.invalid) {
      this.utilService.validateAllFields(this.productForm);
      return;
    } else {

      if (this.productForm.value.id && this.fns["isUpdate"] == false) {
        this.messageService.add({
          severity: 'error',
          summary: 'Thất bại',
          detail: 'Bạn không có quyền cập nhật hàng hóa',
          life: notiTime
        });
        return;
      }
      if (this.productForm.value.id != "" && this.productForm.value.id != null && this.productForm.value.id != undefined && this.fns["isUpdate"] == true) {
        this.content = "Bạn có chắc chắn muốn cập nhật hàng hóa này không?"
        this.popUpTitle = "Sửa hàng hóa";
      } else {
        this.content = "Bạn có chắc chắn muốn tạo mới hàng hóa này không?"
        this.popUpTitle = "Tạo hàng hóa";

      }
      this.confirmModal.open();

    }
  }

  onSearch(field: string) {
    const taxtCode = this.productForm.get(field)?.value;

    if (!taxtCode || taxtCode.trim() === "") {
      return;
    }

    this.hddtStore.getDetail(taxtCode);

    this.hddtStore.info$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(item => {
      if (item != null && item?.mst == null) {
        this.error = "Không có dữ liệu"
      }

      if (item?.mst != null) {
        const address = item?.dctsdchi + ", " + (item?.dctstxa != "" ? item?.dctstxa : item?.dctsxaten) + ", " + (item?.dctstinh != "" ? item?.dctstinh : item?.dctstinhten)

        this.productForm.get('tenKh')?.setValue(item.tennnt);
        this.productForm.get('addressKh')?.setValue(address);
        this.status = item?.tthai == "00" ? "Hoạt động" : "Không hoạt động";
        this.error = '';
      }
    })
  }

  uploadImage() {
    // Khi chọn file thì load preview
    const _this = this;
    const $fileInput = $("#productImage");

    $('#productImage').click();

    $('#productImage').off('change').on('change', function (event: any) {
      const files = event.target.files;
      if (!files || files.length === 0) {

        return;
      }
      const $previewContainer = $('#previewer');

      const maxSize = 512 * 1024 * 1024;
      const allowedTypes = ['image/png', 'image/jpg', 'image/jpeg'];

      if (!allowedTypes.includes(files[0].type)) {
        _this.messageService.add({
          severity: 'error',
          summary: 'Upload thất bại',
          detail: "Tệp phải là định dạng png, jpg, jpeg",
          life: notiTime
        });
        $fileInput.val('');
        return;
      }

      if (files[0].size > maxSize) {

        _this.messageService.add({
          severity: 'error',
          summary: 'Upload thất bại',
          detail: "Kích thước file phải bé hơn hoặc bằng 512MB",
          life: notiTime
        });

        $fileInput.val('');

      } else {
        try {
          $.each(files, function (i: any, file: any) {
            const reader = new FileReader();

            reader.onload = function (e) {
              const $img = $('<img>', {
                src: e!.target!.result,
                class: 'rounded-[8px] w-full h-full block ',
                id: 'uploadImage'
              });
              $previewContainer.append($img);
            };

            reader.readAsDataURL(file);
          });

          $("#uploadedImage").removeClass("hidden")
          _this.isUploadImage = true;
        } catch (err) {
          console.error("Lỗi khi đọc file:", err);
        }

      }

    });
  }

  onShowModal() {
    this.confirmModalDelete.open();
  }

  removeImage() {
    setTimeout(() => {
      this.isUploadImage = false;
      this.isQd = false;
      //thực hiện xóa khối image    
      $("#uploadImage").remove();

      $("#uploadImage").addClass('hidden');

      $("#uploadedImage").addClass('hidden');

      const $fileInput = $("#productImage");
      $fileInput.val('');
    });
  }

  async loadImage(nhom: string, maVt: string) {
    const _this = this;

    this.removeImage();

    // const mst = this.authService.getMstFromToken();
    const tenData = this.authService.getTenDataFromToken();
    const dvisd = await firstValueFrom(this.unitStore.info$);
    // + dvisd?.Nam_tc 
    const path = uploadPathServer + tenData + "/" + "ANH_DOANHTHU/"  + nhom + maVt + ".png";
    // console.log(path,' path');

    function checkImage(url: any, callback: any) {
      const img = new Image();
      img.onload = function () {
        callback(true);
      };
      img.onerror = function () {
        callback(false);
      };
      img.src = `${url}`;
    }

    // Ví dụ:
    checkImage(path, function (exists: any) {
      if (exists) {
        // SET IS UPLOAD LÀ TRUE
        const $previewContainer = $('#previewer');
        var imageTag = `<img src="${path}?ts=${new Date().getTime()}" class="rounded-[8px] w-full h-full block" id="uploadImage"/>`
        $previewContainer.append(imageTag);
        $("#uploadedImage").removeClass("hidden")
        _this.isUploadImage = true;

        //GÁN ẢNH
      }
    });

  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.isMobile = checkScreenSize();
  }

  handleDelete() {
    const id = [this.currentProduct?.ID];
    const req: DeleteProductEffectParams = {
      year: new Date().getFullYear(),
      productIds: id,
      onSuccess: () => {
        this.onSearchData.emit();
        this.messageService.add({
          severity: 'success',
          summary: 'Thông báo',
          detail: 'Xóa thành công',
          life: notiTime
        });
        this.confirmModalDelete.closeModal();
        this.onClose.emit()
      },
      onError: (message: any) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Xóa thất bại',
          detail: message[0].detail,
          life: notiTime
        });
        this.confirmModalDelete.closeModal();
        this.onClose.emit()
      }
    }
    this.productStore.deleteProduct(req);
  }

  openCategoryModal(type: string, data?: any) {
    if (type == 'add') {
      if (this.fns['isCreate'] == false) {
        this.messageService.add({
          severity: 'error',
          summary: 'Thất bại',
          detail: 'Bạn không có quyền thêm mới danh mục hàng hóa',
          life: notiTime
        });
        return;
      }
      this.isVisibleProductCategory = true;
      this.headerTitleDialogProductCategory = "Tạo nhóm hàng";
      this.categoryStore.setCurrentCategory(null);
    } else if (type == 'edit') {
      this.isVisibleProductCategory = true;
      this.headerTitleDialogProductCategory = "Sửa nhóm hàng";
      this.categoryStore.getDetailCategory(data?.ID);
    }
  }


  showDropdown($event: any) {

  }

  onHideProductCategory($event: any) {
    this.isVisibleProductCategory = $event;
  }
}
