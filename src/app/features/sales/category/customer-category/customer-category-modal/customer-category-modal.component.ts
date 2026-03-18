import { AsyncPipe, NgIf } from '@angular/common';
import { Component, DestroyRef, EventEmitter, inject, Input, Output, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { AmDialogComponent } from '@hello_nam/ui-sdk';
import { AmInputControlComponent } from '@hello_nam/ui-sdk';
import { CustomerCategoryDeleteReq, CustomerCategoryReq, CustomerCategoryUpdateReq, CustomerCateogoryCreate, CustomerCateogoryUpdate } from 'app/core/models/request/sale/category/customer/create-customer-category';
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
import { notiTime } from '@shared/utils/utils';
@Component({
  selector: 'app-customer-category-modal',
  imports: [NgIf,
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
    SelectLevelComponent,
    ConfirmModalComponent
  ],
  templateUrl: './customer-category-modal.component.html',
  styleUrl: './customer-category-modal.component.css'
})
export class CustomerCategoryModalComponent {
  @ViewChild("confirmModal") confirmModal!: ConfirmModalComponent;
  @Input() isVisible: boolean = false;
  @Input() fns: any;
  @Output() onClose = new EventEmitter<void>();
  @Output() onSearchCategory = new EventEmitter<void>();
  @Output() onSearchAfterDelete = new EventEmitter<void>();
  @Input() headerTitle: string = "";
  cusCategoryForm: FormGroup;
  dataKeyGaimVm$: Observable<any>;
  private destroyRef = inject(DestroyRef)
  status: string = '';
  isVisibleV1: boolean = false;
  visible: boolean = false;
  itemToDelete: any = '';
  content: any;
  dataCategoryVm$: Observable<any>;
  dialogStyle = {
    width: '40rem'
  }
  popupTitle: any;
  error: string = "";
  groups = [
    { id: 1, name: 'Quần áo', value: 1 },
    { id: 2, name: 'Rau củ', value: 2 },
    { id: 3, name: 'Đồ ăn vặt', value: 3 },
  ];
  data: any = [{
    "TK": "KH",
    "MA_NHOM": "",
    "TEN_NHOM": "Chọn nhóm",
    "CAP": 1,
    "ID": "000"
  }];


  constructor(
    private fb: FormBuilder,
    private keygaimStore: KeygaimStore,
    private utilService: UtilService,
    private messageService: MessageService,
    private categoryStore: CategoryStore,
    private hddtStore: HddtStore

  ) {
    this.keygaimStore.getConfigSuDung("SUDUNGMANHOM");
    this.cusCategoryForm = this.fb.group({
      tenNhom: ["", Validators.required],
      ID: [""],
      parentGroup: [""]
    });

    this.dataKeyGaimVm$ = this.keygaimStore.dataKeygaimVm$;
    this.dataCategoryVm$ = this.categoryStore.dataCategoryVm$;

  }

  ngOnInit(): void {
    const current = this.cusCategoryForm?.value || {}; // Lấy dữ liệu hiện tại nếu có

    this.searchCategoryList();
    this.categoryStore.getCurrentCategory$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(item => {
      this.cusCategoryForm = this.fb.group({
        tenNhom: [item != null ? item.TEN_NHOM : "", Validators.required],
        ID: [item != null ? item.ID : ""],
        parentGroup: [item != null ? this.findParentGroup(item, this.data) : "",]
      });

      if (item) {
        this.cusCategoryForm.get("parentGroup")?.disable();
      }

    })
    this.categoryStore.categoryList$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(item => {
      if (item != null) {
        this.data = [];
        this.data = [{
          "TK": "KH",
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


  onSubmit() {

    if (this.cusCategoryForm.invalid) {
      this.utilService.validateAllFields(this.cusCategoryForm);
      return;
    }

    var form = this.cusCategoryForm;

    if (form.value.ID) {
      const request: CustomerCateogoryUpdate =
      {
        TK: "KH",
        MA_NHOM: "",
        TEN_NHOM: form.value.tenNhom,
        CAP: form.value.parentGroup?.CAP,
        ID: form.value.ID,
        ParentCode: form.value.parentGroup?.MA_NHOM
      };

      const req: CustomerCategoryUpdateReq = {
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
            this.cusCategoryForm.reset();
            this.searchCategoryList();
            this.confirmModal.closeModal();
          }
        }
      }

      this.categoryStore.updateCategory(req);

    } else {

      const request: CustomerCateogoryCreate =
      {
        TK: "KH",
        MA_NHOM: "",
        TEN_NHOM: form.value.tenNhom,
        CAP: form.value.parentGroup?.CAP,
        ParentCode: form.value.parentGroup?.MA_NHOM
      };

      const req: CustomerCategoryReq = {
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
            this.cusCategoryForm.reset();
            this.searchCategoryList();
            this.confirmModal.closeModal();
          }
        }
      }
      this.categoryStore.createCategory(req);

    }
  }

  hasErrorInput(controlName: string, errorName: string): boolean {
    const control = this.cusCategoryForm.get(controlName);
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

    const req: CustomerCategoryDeleteReq = {
      categoryIds: [this.cusCategoryForm.value.ID],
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
          this.cusCategoryForm.reset();
          this.onClose.emit(event);
          this.onSearchAfterDelete.emit();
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
          this.cusCategoryForm.reset();
          this.onClose.emit(event);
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

  onChange($event: any) {

  }
  showConfirmModal() {
    if (this.cusCategoryForm.invalid) {
      this.utilService.validateAllFields(this.cusCategoryForm);
      return;
    } else {
      if (this.fns['isUpdate'] == false  && this.cusCategoryForm.value.ID != "") {
        this.messageService.add({
          severity: 'error',
          summary: 'Thất bại',
          detail: 'Bạn không có quyền cập nhật danh mục khách hàng',
          life: notiTime
        });
        return;
      }
      if (this.cusCategoryForm.value.ID != "" && this.cusCategoryForm.value.ID != null && this.cusCategoryForm.value.ID != undefined) {
        this.content = "Bạn có chắc chắn muốn cập nhật nhóm khách hàng này không?";
        this.popupTitle = "Sửa nhóm khách hàng";
      } else {
        this.content = "Bạn có chắc chắn muốn tạo mới nhóm khách hàng này không?"
        this.popupTitle = "Tạo nhóm khách hàng";

      }
      this.confirmModal.open();
    }
  }

  findParentGroup(item: any, data: any) {
    const idx = item.MA_NHOM.lastIndexOf("_");
    const parentGroup = idx !== -1 ? item.MA_NHOM.substring(0, idx) : null;
    const result = data.find((x: any) => x.MA_NHOM == parentGroup);
    return result;
  }
}
