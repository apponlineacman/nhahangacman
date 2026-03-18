import { AsyncPipe, NgIf } from '@angular/common';
import { Component, DestroyRef, EventEmitter, inject, Input, Output, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AmDialogComponent } from '@hello_nam/ui-sdk';
import { AmInputControlComponent } from '@hello_nam/ui-sdk';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { ProductCategoryDeleteReq, ProductCategoryReq, ProductCategoryUpdateReq, ProductCateogoryCreate, ProductCateogoryUpdate } from 'app/core/models/request/sale/category/product/create-product-category';
import { UtilService } from 'app/core/services/util.service';
import { CategoryStore } from 'app/core/stores/category.store';
import { HddtStore } from 'app/core/stores/hddt.store';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { MessageService } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { SelectModule } from 'primeng/select';
import { Observable } from 'rxjs';
import { SelectLevelComponent } from '../../components/select-level/select-level.component';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { InputNumberModule } from 'primeng/inputnumber';
import { notiTime } from '@shared/utils/utils';

@Component({
  selector: 'app-product-category-modal',
  imports: [
    NgIf,
    AmDialogComponent,
    AmDialogComponent,
    IconFieldModule,
    NgIf,
    InputIconModule,
    NgIf,
    AsyncPipe,
    SelectModule,
    IconFieldModule,
    AmButtonComponent,
    AmInputControlComponent,
    ReactiveFormsModule,
    FormsModule,
    DialogModule,
    ConfirmModalComponent,
    SelectLevelComponent,
    InputNumberModule
  ],
  templateUrl: './product-category-modal.component.html',
  styleUrl: './product-category-modal.component.css'
})
export class ProductCategoryModalComponent {
  @ViewChild("confirmModal") confirmModal!: ConfirmModalComponent;
  @Input() isVisible: boolean = false;
  @Output() onClose = new EventEmitter<void>();
  @Output() onSearchCategory = new EventEmitter<void>();
  @Output() onSearchCategoryAfterDelete = new EventEmitter<void>();
  @Input() headerTitle: string = "";
  @Input() fns: any;
  content: any = "Bạn có chắc chắn thêm mới nhóm hàng này không?";
  productCategoryForm!: FormGroup;
  dataKeyGaimVm$: Observable<any>;
  popupTitle: any;
  private destroyRef = inject(DestroyRef)
  status: string = '';
  isVisibleV1: boolean = false;
  visible: boolean = false;
  itemToDelete: any = '';

  dataCategoryVm$: Observable<any>;
  dialogStyle = {
    width: '40rem'
  }
  version: any;
  error: string = "";
  groups = [
    { id: 1, name: 'Quần áo', value: 1 },
    { id: 2, name: 'Rau củ', value: 2 },
    { id: 3, name: 'Đồ ăn vặt', value: 3 },
  ];

  chiTieus = [
    { id: 1, name: '281', value: "281" },
    { id: 2, name: '282', value: "282" },
    { id: 3, name: '291', value: "291" },
    { id: 4, name: '292', value: "292" },
    { id: 5, name: '301', value: "301" },
    { id: 6, name: '302', value: "302" },
    { id: 7, name: '311', value: "311" },
  ]
  thues = []
  thuesDN = [
  ]
  thueshkd = [
    { id: 1, name: '1%', value: 1 },
    { id: 2, name: '0%', value: 0 },
    { id: 3, name: '5%', value: 5 },
    { id: 4, name: '0%', value: 0 },
    { id: 5, name: '3%', value: 3 },
    { id: 6, name: '0%', value: 0 },
    { id: 7, name: '2%', value: 2 },
  ]
  thuetncn = [
    { id: 1, name: '0.5%', value: 0.5 },
    { id: 2, name: '0.5%', value: 0.5 },
    { id: 3, name: '2%', value: 2 },
    { id: 4, name: '2%', value: 2 },
    { id: 5, name: '1,5%', value: 1.5 },
    { id: 6, name: '1,5%', value: 1.5 },
    { id: 7, name: '2%', value: 2 },
  ]
  data: any = [];

  constructor(
    private fb: FormBuilder,
    private keygaimStore: KeygaimStore,
    private utilService: UtilService,
    private messageService: MessageService,
    private categoryStore: CategoryStore,
    private hddtStore: HddtStore

  ) {
    this.keygaimStore.getConfigPhienBan("PHIENBAN");
    this.keygaimStore.getConfigHTKK("HTKK_PP_TINHTHUE");


    this.keygaimStore.getConfigSuDung("SUDUNGMANHOM");

    this.keygaimStore.htkk$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(item => {

      if (item?.HTKK == '1') {
        this.productCategoryForm = this.fb.group({
          tenNhom: ["", Validators.required],
          ID: [""],
          parentGroup: [""],
          maChiTieu: ["", Validators.required],
          thuevat: ["", Validators.required],
          thueTNCN: ["", Validators.required]
        });
        if (item) {
          this.productCategoryForm.get('thuevat')?.disable();
          this.productCategoryForm.get('thueTNCN')?.disable();
        }
      } else {
        this.productCategoryForm = this.fb.group({
          tenNhom: ["", Validators.required],
          ID: [""],
          parentGroup: [""],
        });
      }
    })


    this.dataKeyGaimVm$ = this.keygaimStore.dataKeygaimVm$;
    this.dataCategoryVm$ = this.categoryStore.dataCategoryVm$;

  }

  ngOnInit(): void {
    const current = this.productCategoryForm?.value || {};
    this.keygaimStore.phienban$.subscribe(item => {
      this.version = item;
      if (this.version != '') {
        this.searchCategoryList();
      }
    });
    this.categoryStore.getCurrentCategory$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(item => {
      this.keygaimStore.htkk$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(x => {
        if (x?.HTKK == '1') {
          this.productCategoryForm = this.fb.group({
            tenNhom: [item != null ? item.TEN_NHOM : "", Validators.required],
            ID: [item != null ? item.ID : ""],
            parentGroup: [item != null ? this.findParentGroup(item, this.data) : ""],
            maChiTieu: [item != null ? item.CHI_TIEU : "", Validators.required],
            thuevat: [{ value: item != null ? item.VAT88 : "", disabled: true }, Validators.required],
            thueTNCN: [{ value: item != null ? item.TNCN88 : "", disabled: true }, Validators.required]
          });

        } else {
          this.productCategoryForm = this.fb.group({
            tenNhom: [item != null ? item.TEN_NHOM : "", Validators.required],
            ID: [item != null ? item.ID : ""],
            parentGroup: [item != null ? this.findParentGroup(item, this.data) : ""],
          });
        }

        if (item) {
          this.productCategoryForm.get("parentGroup")?.disable();
        }
      })
    })
    this.categoryStore.categoryList$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(item => {
      if (item != null) {
        this.data = [];
        this.data = [{
          "TK": this.version,
          "MA_NHOM": "",
          "TEN_NHOM": "Chọn nhóm",
          "CAP": 1,
          "ID": "000"
        }];
        this.data.push(...item);
      }
    })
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
  }


  onHide(event: any) {
    this.onClose.emit(event);
  }

  closeModal(event: any) {
    this.onClose.emit(event);
  }

  handleChangeMct($event: any) {
    //tìm index
    var selectedItemindex = this.chiTieus.findIndex(x => x.value == $event.value);
    var thueVat = this.thueshkd[selectedItemindex];
    var thueTNCN = this.thuetncn[selectedItemindex];

    //tìm object tương ứng trong 2 mảng
    this.productCategoryForm.get('thuevat')?.setValue(thueVat?.value)
    this.productCategoryForm.get('thueTNCN')?.setValue(thueTNCN?.value);
  }

  onSubmit() {
    if (this.productCategoryForm.invalid) {
      this.utilService.validateAllFields(this.productCategoryForm);
      return;
    }

    var form = this.productCategoryForm;
    var rawValueForm = this.productCategoryForm.getRawValue();

    if (form.value.ID) {
      const request: ProductCateogoryUpdate =
      {
        TK: "SP",
        MA_NHOM: "",
        TEN_NHOM: form.value.tenNhom,
        ID: form.value.ID,
        CAP: form.value.parentGroup?.CAP,
        ParentCode: form.value.parentGroup?.MA_NHOM,
        CHI_TIEU: form.value.maChiTieu,
        VAT88: rawValueForm.thuevat,
        TNCN88: rawValueForm.thueTNCN
      };

      const req: ProductCategoryUpdateReq = {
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
            this.productCategoryForm.reset();
            this.searchCategoryList();
            this.confirmModal.closeModal();

          }
        }
      }
      this.categoryStore.updateCategory(req);

    } else {
      var rawValueForm = this.productCategoryForm.getRawValue();
      const request: ProductCateogoryCreate =
      {
        TK: "SP",
        MA_NHOM: "",
        TEN_NHOM: form.value.tenNhom,
        CAP: form.value.parentGroup?.CAP,
        ParentCode: form.value.parentGroup?.MA_NHOM,
        CHI_TIEU: form.value.maChiTieu,
        VAT88: rawValueForm.thuevat,
        TNCN88: rawValueForm.thueTNCN
      };


      const req: ProductCategoryReq = {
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
            this.productCategoryForm.reset();
            this.searchCategoryList();
            this.confirmModal.closeModal();
          }
        }
      }

      this.categoryStore.createCategory(req);
    }


  }

  hasErrorInput(controlName: string, errorName: string): boolean {
    const control = this.productCategoryForm.get(controlName);
    if (control == null) {
      return false;
    }
    return (control.dirty || control.touched) && control.hasError(errorName);
  }

  onAddData() { }

  searchCategoryList() {
    this.onSearchCategory.emit()
  }

  openModal(isOpen: boolean) {
    this.isVisibleV1 = isOpen;
  }

  close(value: any) {
    this.isVisibleV1 = value;
  }

  handleDelete() {

    const req: ProductCategoryDeleteReq = {
      categoryIds: [this.productCategoryForm.value.ID],
      onSuccess: (errorMessage: any) => {
        this.messageService.add({
          severity: errorMessage[0].severity,
          summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
          detail: errorMessage[0].detail ?? "Thành công",
          life: notiTime
        });
        if (errorMessage[0].severity != 'error') {
          var event: any = false;
          this.visible = false;
          this.onClose.emit(event);
          this.productCategoryForm.reset();
          this.onSearchCategoryAfterDelete.emit();
          this.searchCategoryList();
        }
      },
      onError: (errorMessage: any) => {
        this.messageService.add({
          severity: errorMessage[0].severity,
          summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
          detail: errorMessage[0].detail,
          life: notiTime
        });
        if (errorMessage[0].severity != 'error') {
          var event: any = false;
          this.visible = false;
          this.onClose.emit(event);
          this.productCategoryForm.reset();
          this.searchCategoryList();
        }
      }
    }

    this.categoryStore.deleteCategory(req);
  }

  showConfirm(name: string) {
    this.itemToDelete = name;
    this.visible = true;
  }

  findParentGroup(item: any, data: any) {
    const idx = item.MA_NHOM.lastIndexOf("_");
    const parentGroup = idx !== -1 ? item.MA_NHOM.substring(0, idx) : null;
    const result = data.find((x: any) => x.MA_NHOM == parentGroup);
    return result;
  }

  showPopup() {
    if (this.productCategoryForm.invalid) {
      this.utilService.validateAllFields(this.productCategoryForm);
      return;
    }

    if (this.productCategoryForm.value.ID) {
      this.content = "Bạn có chắc chắn muốn cập nhật nhóm hàng này không?"
      this.popupTitle = "Sửa nhóm hàng"
    } else {
      this.content = "Bạn có chắc chắn muốn tạo mới nhóm hàng này không?";
      this.popupTitle = "Tạo nhóm hàng"
    }

    if (this.fns['isUpdate'] == false && this.productCategoryForm.value.ID != "") {
      this.messageService.add({
        severity: 'error',
        summary: 'Thất bại',
        detail: 'Bạn không có quyền cập nhật danh mục hàng hóa',
        life: notiTime
      });
      return;
    }
    this.confirmModal.open();
  }
}
