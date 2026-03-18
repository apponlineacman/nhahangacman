import { AsyncPipe, NgFor, NgIf, NgClass } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, Output, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { AmDialogComponent } from '@hello_nam/ui-sdk';
import { AmInputControlComponent } from '@hello_nam/ui-sdk';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { SearchPermissionRequest } from 'app/core/models/request/permissions/search-permission-request';
import { DeleteRoleEffectParams, RoleCreate, RoleCreateReq, RoleUpdate, RoleUpdateReq } from 'app/core/models/request/role/role-search-request';
import { UtilService } from 'app/core/services/util.service';
import { PermissionStore } from 'app/core/stores/permission.store';
import { RoleStore } from 'app/core/stores/role.store';
import { AccordionModule } from 'primeng/accordion';
import { MessageService } from 'primeng/api';
import { SelectModule } from 'primeng/select';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { Observable } from 'rxjs';
import { checkScreenSize, notiTime } from '@shared/utils/utils';
import { AmPaginationComponent } from '@hello_nam/ui-sdk';
import { PaginatorState } from 'primeng/paginator';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AmCheckboxComponent } from '@hello_nam/ui-sdk';

@UntilDestroy()
@Component({
  selector: 'app-role-create-modal',
  imports: [AmPaginationComponent, ConfirmModalComponent, AmCheckboxComponent, NgClass, AsyncPipe, AmButtonComponent, AmDialogComponent, SelectModule, FormsModule, ReactiveFormsModule, NgIf, AmInputControlComponent, AccordionModule, ToggleSwitchModule, NgFor],
  templateUrl: './role-create-modal.component.html',
  styleUrl: './role-create-modal.component.css'
})
export class RoleCreateModalComponent {
  @Input() isVisible: boolean = false;
  @Input() fns: any;
  @Input() isDetail: boolean = false;
  @Input() isDelete: boolean = false;
  @ViewChild("confirmModal") confirmModal!: ConfirmModalComponent;
  @ViewChild("confirmModalDelete") confirmModalDelete!: ConfirmModalComponent;
  @Output() onClose = new EventEmitter<void>();
  @Output() onSearchData = new EventEmitter<void>();
  @Output() onUnselectRow = new EventEmitter<string>();
  @Input() headerTitle: string = "";
  activeIndex: number = -1;
  content: string = "Bạn có chắc chắn muốn thêm vai trò này không?";
  checked: boolean = false;
  isCheck: boolean = false;
  roleForm: FormGroup;
  status: string = '';
  isVisibleV1: boolean = false;
  activePanels: number[] = [];
  dialogStyle = {
    width: '50rem'
  }
  first: any = 0;
  page: number = 1;
  pageSize: number = 15;
  error: string = "";
  groups = [
    { id: 1, name: 'Quần áo', value: 1 },
    { id: 2, name: 'Rau củ', value: 2 },
    { id: 3, name: 'Đồ ăn vặt', value: 3 },
  ];

  statusList: any = [
    { id: 1, name: 'Hoạt động ', value: true },
    { id: 2, name: 'Không hoạt động ', value: false },
  ]
  dataPermissionVm$: Observable<any>;
  selectedIds: number[] = [];
  dataCheckedAll: any[] = [];
  data: any;
  isEdit: any;
  currentItem: any;

  isMobile: boolean = false;
  titlePopup: any = "";
  searchCustomerByAccount: boolean = false;


  constructor(
    private fb: FormBuilder,
    private utilService: UtilService,
    private messageService: MessageService,
    private permissionStore: PermissionStore,
    private roleStore: RoleStore

  ) {
    this.dataPermissionVm$ = this.permissionStore.dataPermissionVm$;
    this.roleForm = this.fb.group({
      roleName: [{ value: "", disabled: this.isDetail }, Validators.required],
      description: [{ value: "", disabled: this.isDetail }],
      isActive: [true, Validators.required],
      permissions: this.fb.array([]),
      version: [""],
      id: [""]
    });
    // this.isEdit = false;
    // this.expandAll(false, []);
    // this.onChangeAll(false, []);
    // this.checked = false;
    // console.log('vao day roi contructor');
  }

  get permissions(): FormArray {
    return this.roleForm.get('permissions') as FormArray;
  }

  ngOnInit(): void {
    this.isMobile = checkScreenSize();

    this.roleStore.getCurrentRole$.pipe(untilDestroyed(this)).subscribe(item => {
      if (item != null && item?.ROLE_NAME != "") {
        this.isEdit = true;
        this.currentItem = item;
        this.expandAll(false, []);
      } else {
        this.isEdit = false;
        this.expandAll(false, []);
        this.onChangeAll(false, []);
        this.checked = false;

      }
      this.roleForm = this.fb.group({
        roleName: [{ value: item != null ? item.ROLE_NAME : "", disabled: this.isDetail }, Validators.required],
        description: [{ value: item != null ? item.DESCRIPTION : "", disabled: this.isDetail }],
        isActive: [{ value: item != null ? item.IS_ACTIVE : true, disabled: this.isDetail }, Validators.required],
        version: [item != null ? item.SO_CMT : ""],
        id: [item != null ? item.ID : ""],
      });

      this.searchPermissionRefactoredList();
      if (this.isEdit == true) {

        this.selectedIds = item.Permissions.map((x: any) => x.ID);
        this.selectedIds = [...this.selectedIds, 999, 1000];
        var isByAccount = item.Permissions.find((x: any) => x.ID == 0);
        if (isByAccount) {

          this.searchCustomerByAccount = true;
        } else {
          this.searchCustomerByAccount = false;
        }
      }
    })

    this.permissionStore.permissionList$.pipe(untilDestroyed(this)).subscribe(item1 => {
      if (this.isEdit == true) {
        var currentPermission = this.currentItem!.Permissions.map((j: any) => j.ID);

        const updateData = item1?.map((x: any) => ({
          ...x,
          Children: x.Children.map((y: any) => ({
            ...y,
            isActive: currentPermission.includes(y.ID),
          })),
        }));


        this.data = updateData;
        this.data.forEach((element: any) => {
          // if (element.Children.length == this.countActiveChildren(element.Children)) {
          //   element.isActive = true;
          // } else {
          //   element.isActive = false;
          // }
          if (this.countActiveChildren(element.Children) > 0) {
            element.isActive = true;
          }
        });

        this.checked = this.countAllChecked(this.data);
      } else {
        this.data = item1;
      }

    });
  }

  onHide(event: any) {
    this.onClose.emit(event);
  }

  closeModal(event: any) {
    this.onClose.emit(event);
  }

  onSubmit() {
    if (this.roleForm.invalid && this.isDetail == false) {
      this.utilService.validateAllFields(this.roleForm);
      return;
    }

    var form = this.roleForm;
    if (form.value.id != "") {
      if (this.searchCustomerByAccount) {
        if (!this.selectedIds.includes(0)) {
          this.selectedIds.push(0);
        }
      } else {
        this.selectedIds = this.selectedIds.filter(x => x != 0);
      }
      this.selectedIds = [...new Set(this.selectedIds)];


      const request: RoleUpdate =
      {
        ID: form.value.id,
        ROLE_NAME: form.value.roleName,
        DESCRIPTION: form.value.description,
        IS_ACTIVE: form.value.isActive,
        PERMISSIONS: this.selectedIds,
        VERSION: form.value.version
      };

      const req: RoleUpdateReq = {
        req: request,
        onSuccess: (errorMessage: any) => {
          this.messageService.add({
            severity: errorMessage[0].severity,
            summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
            detail: errorMessage[0].detail,
            life: notiTime
          });

          if (errorMessage[0].severity != "error") {
            var event: any = false;
            this.onClose.emit(event);
          }
          this.confirmModal.closeModal();
          this.onSearchData.emit();
          this.onUnselectRow.emit(form.value.id);
        }
      }
      this.roleStore.updateRole(req);

    } else {
      if (this.searchCustomerByAccount) {
        this.selectedIds.push(0);
      }
      this.selectedIds = [...new Set(this.selectedIds)];

      const request: RoleCreate =
      {
        ROLE_NAME: form.value.roleName,
        DESCRIPTION: form.value.description,
        IS_ACTIVE: form.value.isActive,
        PERMISSIONS: this.selectedIds,
      };

      const req: RoleCreateReq = {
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
            this.roleForm.reset();
          }
          this.confirmModal.closeModal();
          this.onSearchData.emit();
        }
      }


      this.roleStore.createRole(req);
    }
  }

  hasErrorInput(controlName: string, errorName: string): boolean {
    const control = this.roleForm.get(controlName);
    if (control == null) {
      return false;
    }
    return (control.dirty || control.touched) && control.hasError(errorName);
  }

  onAddData() { }

  searchPermissionRefactoredList() {
    const req: SearchPermissionRequest = {
      PageNumber: this.page,
      PageSize: this.pageSize,
      Keyword: "",
      SortBy: "",
      SortDir: "",
      Status: "",
      IsGroup: true
    }
    this.permissionStore.getPermissionInRoleViewList(req);
  }

  openModal() {
    if (this.roleForm.invalid) {
      this.utilService.validateAllFields(this.roleForm);
      return;
    }

    //kiểm tra là update
    if (this.roleForm.value.id != "" && this.fns['isUpdate'] == false) {
      this.messageService.add({
        severity: 'error',
        summary: 'Thất bại',
        detail: 'Bạn không có quyền cập nhật vai trò',
        life: notiTime
      });
      return;
    }
    if (this.roleForm.value.id != "" && this.roleForm.value.id != undefined && this.roleForm.value.id != null) {
      this.content = "Bạn có chắc chắn muốn cập nhật vai trò này không?";
      this.titlePopup = "Sửa vai trò"
    } else {
      this.content = "Bạn có chắc chắn muốn tạo mới vai trò này không?";
      this.titlePopup = "Tạo vai trò"
    }
    this.confirmModal.open();
  }

  onToggleChange(checked: boolean, itemId: any, type: string = '', dataPermissionVm?: any, item?: any, child?: any) {

    if (type == 'parent') {
      //thể hiện báo cáo là cha
      //ta sẽ lấy all child của nó rồi 
      //ta vào selectedids để ta xóa các item có id trùng với child đi á 
      //rồi ta sẽ add vào lại nêu slaf checked = true
      //còn checked = false thì ta chỉ cần xóa thôi á
      let childIds = itemId.Children.map((child: any) => child.ID);

      if (itemId.isActive) {
        this.selectedIds = this.selectedIds.filter(x => !childIds.includes(x));
        childIds.forEach((item: any) => this.selectedIds.push(item));
        this.checked = this.countAllChecked(dataPermissionVm);
      } else {
        this.selectedIds = this.selectedIds.filter(x => !childIds.includes(x));
        this.checked = false;
        this.searchCustomerByAccount = false;
      }


      dataPermissionVm.forEach((element: any) => {
        if (element.Key == itemId.Key) {
          element.Children.forEach((child: any) => {
            child.isActive = checked;
          });
        }
      });

      this.data = dataPermissionVm;
    }
    else {
      if (checked) {
        if (!this.selectedIds.includes(itemId)) {
          this.selectedIds.push(itemId);
        }
        if (child?.PERMISSIONNAME == "Tìm kiếm khách hàng") {
          this.searchCustomerByAccount = true;
        }
      } else {
        this.selectedIds = this.selectedIds.filter(id => id !== itemId);
        if (child?.PERMISSIONNAME == "Tìm kiếm khách hàng") {
          this.searchCustomerByAccount = false;
        }
      }


      //ta sẽ vào mảng duyệt đúng cái Key rồi ta vào children rồi set giá trị isActive  = checked 
      dataPermissionVm.forEach((element: any) => {
        if (element.Key == item.Key) {
          element.Children.forEach((child: any) => {
            if (child.ID == itemId) {
              child.isActive = checked;
              this.checked = false;
              return;
            }
          });

          // if (element.Children.length == this.countActiveChildren(element.Children)) {
          //   element.isActive = true;
          //   this.checked = this.countAllChecked(dataPermissionVm);

          // } else {
          //   element.isActive = false;
          //   this.checked = false;
          // }

          if (this.countActiveChildren(element.Children) > 0) {
            element.isActive = true;
            this.checked = this.countAllChecked(dataPermissionVm);
          } else {
            element.isActive = false;
            this.checked = false;
          }

        }
      });
      //rồi nếu cứ hư hế cho đến khi số lượng checked = tổng số luongj từ item thì ta sẽ update cái trường isActive của thằng cha vê true

    }


  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.isMobile = checkScreenSize();
  }

  onChangeAll(checked: boolean, data: any) {

    if (this.isEdit) {
    }
    this.selectedIds = [];
    data.forEach((element: any) => {
      element.isActive = checked;
      element.Children.forEach((child: any) => {
        if (checked == true) {
          this.selectedIds.push(child.ID)
        }
        child.isActive = checked;
      });
    });

    this.data = [...data];

  }

  expandAll(isCheck: any, data: any) {
    var count = 0;

    if (isCheck == true) {
      data.forEach((item: any) => {
        this.activePanels.push(count);
        count++;
      })
      this.activePanels = [...this.activePanels];
    } else if (isCheck == false) {
      this.activePanels = [];
      this.activePanels = [...this.activePanels];
    }
    this.isCheck = isCheck;
  }

  onPageChange(paginatorState: PaginatorState): void {
    this.page = paginatorState.page! + 1 || 1;
    this.pageSize = paginatorState.rows || 10;
    this.searchPermissionRefactoredList();

  }

  private countActiveChildren(children: any[]) {
    return children.reduce((count, child) => count + (child.isActive ? 1 : 0), 0);
  }

  private countAllChecked(data: any) {
    let counter = 0;

    data.forEach((element: any) => {
      if (element.isActive) {
        counter++;
      }
    });

    if (counter == data.length) {
      return true;
    } else {
      return false;
    }
  }

  handleDelete() {
    const ids = [this.currentItem?.ID];
    const req: DeleteRoleEffectParams = {
      roleIds: ids,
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
        // this.getOrderList();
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
    this.roleStore.deleteRole(req);
  }

  onShowModal() {
    this.confirmModalDelete.open()
  }

  handleChange($event: any) {
    this.searchCustomerByAccount = $event;
  }
}
