import { AsyncPipe, NgIf, NgClass } from '@angular/common';
import { Component, DestroyRef, EventEmitter, inject, Input, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { AmDialogComponent } from '@hello_nam/ui-sdk';
import { AmInputControlComponent } from '@hello_nam/ui-sdk';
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
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { notiTime } from '@shared/utils/utils';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { AmTextareaControlComponent } from '@hello_nam/ui-sdk';
import { AmSelectLevelComponent } from '@shared/components/select/am-select-level/am-select-level.component';
import { UserStore } from 'app/core/stores/user.store';
import { CreateUserReq, CreateUserRequest, DeleteUserReq, SearchUserRequest, UpdateUserReq, UpdateUserRequest } from 'app/core/models/request/user/user-search-request';
import { RoleStore } from 'app/core/stores/role.store';
import { SearchRoleRequest } from 'app/core/models/request/role/role-search-request';
import { TKStore } from 'app/core/stores/tk.store';
import { SearchTkRequest } from 'app/core/models/request/tk/tk-search-request';
import { MultiSelect, MultiSelectModule } from 'primeng/multiselect';
import { RoleCreateModalComponent } from 'app/features/roles/components/role-create-modal/role-create-modal.component';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-user-create',
  imports: [ToastModule, AmDialogComponent, MultiSelectModule, AmTextareaControlComponent, RoleCreateModalComponent, AmSelectLevelComponent, ConfirmModalComponent, IconFieldModule, NgIf, InputIconModule, NgIf, AsyncPipe, SelectModule, IconFieldModule, AmButtonComponent, AmInputControlComponent, ReactiveFormsModule, FormsModule, NgClass],
  templateUrl: './user-create.component.html',
  styleUrl: './user-create.component.css'
})
export class UserCreateComponent {
  @ViewChild('confirmModal') confirmModal!: ConfirmModalComponent;
  @ViewChild('confirmModalDelete') confirmModalDelete!: ConfirmModalComponent;
  @ViewChild('roleSelect') roleSelect!: MultiSelect;

  @Input() isVisible: boolean = false;
  @Input() isDelete: boolean = false;
  @Input() fns: any;
  @Output() onClose = new EventEmitter<void>();
  @Output() onSearchData = new EventEmitter<void>();
  @Input() headerTitle: string = "";
  content: string = "Bạn có chắc chắn muốn thêm khách hàng này không?";
  titlePopup: any;

  userForm: FormGroup;
  dataKeyGaimVm$: Observable<any>;
  private destroyRef = inject(DestroyRef)
  status: string = '';
  isVisibleCreateRole: boolean = false;

  dataCategoryVm$: Observable<any>;
  dataUserVm$: Observable<any>;
  dataRoleVm$: Observable<any>;
  dataTkVm$: Observable<any>;
  userId: string = ""
  dialogStyle = {
    width: '50rem'
  }
  error: string = "";
  roleList: any;
  parentItem: any = null;
  userSelectList: any;


  fnsRole: any = {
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

  currentUser: any;
  isMobile: boolean = window.innerWidth <= 768;

  constructor(
    private fb: FormBuilder,
    private keygaimStore: KeygaimStore,
    private utilService: UtilService,
    private messageService: MessageService,
    private categoryStore: CategoryStore,
    private customerStore: CustomerStore,
    private hddtStore: HddtStore,
    private userStore: UserStore,
    private roleStore: RoleStore,
    private tkStore: TKStore

  ) {
    this.keygaimStore.getConfigSuDung("SUDUNGMANHOM");
    this.userForm = this.fb.group({
      fullName: [""],
      username: ["", Validators.required],
      password: ["", [Validators.required]],
      confirmPassword: ["", [Validators.required, this.matchPasswordValidator.bind(this)]],
      tkDt: ["", Validators.required],
      parent: [""],
      email: ["", Validators.pattern("^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\\.[a-zA-Z0-9-]+)*$")],
      dienthoai: ["",Validators.pattern(/^\d{10}$/)],
      roles: ["", Validators.required],

    });

    this.dataKeyGaimVm$ = this.keygaimStore.dataKeygaimVm$;
    this.dataCategoryVm$ = this.categoryStore.dataCategoryVm$;
    this.dataUserVm$ = this.userStore.dataUserVm$;
    this.dataRoleVm$ = this.roleStore.roleVm$;
    this.dataTkVm$ = this.tkStore.dataStoreVm$;


    this.keygaimStore.suDungMa$.subscribe(item => {
      // if (item?.SuDungMa == "0") {

      //   const control = this.userForm.get('maKh');
      //   if (control) {
      //     control.addValidators(Validators.required);
      //     control.updateValueAndValidity();
      //   }
      // }
    })
  }

  ngOnInit(): void {
    const current = this.userForm?.value || {};

    this.searchCategoryList();
    this.getList();
    this.getRoleList();
    this.getTkList();

    this.userStore.getCurrentUser$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(item => {
      this.currentUser = item;
      this.userForm = this.fb.group({
        fullName: [item != null ? item.FULLNAME : ""],
        username: [item != null ? item.USERNAME : "", Validators.required],
        password: ["", item != null ? [] : [Validators.required]],
        confirmPassword: ["", item != null ? [this.matchPasswordValidator.bind(this)] : [Validators.required, this.matchPasswordValidator.bind(this)]],
        parent: [item != null ? item.Parent : ""],
        email: [item != null ? item.Email : "", [Validators.pattern("^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\\.[a-zA-Z0-9-]+)*$")]],
        dienthoai: [item != null ? item.DIEN_THOAI : "",Validators.pattern(/^\d{10}$/)],
        roles: [item != null ? item?.QUYEN == "1" ? [0] : item.Roles.map((x: any) => x.ID) : "", Validators.required],
        tkDt: [item != null ? item.TK_DTHU : "", Validators.required],
        id: [item != null ? item.U_ID : null],
      });



      this.userStore.getUserListSelect$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(item1 => {
        if (item != null) {
          item1 = item1.filter((x: any) => x.U_ID != item.U_ID);
          this.userSelectList = item1;

        } else {
          this.userSelectList = item1;
        }
        this.parentItem = item?.Parent == null ? {
          U_ID: null,
          FULLNAME: 'Tự quản',
          USERNAME: ''
        } : this.userSelectList.find((x:any) => x.U_ID == item?.Parent?.U_ID);


        this.userId = this.parentItem?.U_ID;
      })
    })

    this.roleStore.getRoleList$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(item => {
      if (item != null) {
        const role = {
          ID: 0,
          ROLE_NAME: "Admin",
        };
        item.unshift(role);
        this.roleList = item;
      }
    });

    this.userStore.getUserListSelect$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(item => {
      var defaultUser: any = {
        U_ID: null,
        FULLNAME: 'Tự quản',
        USERNAME: ''
      }
      item.unshift(defaultUser);
    })

  }

  onHide(event: any) {
    this.onClose.emit(event);
  }


  onCloseCreateRoleModal(event: any) {
    this.isVisibleCreateRole = false;
  }


  onChange($event: any, type: string) {
    if (type == "userId") {
      this.userId = $event.U_ID;
    }
  }

  closeModal(event: any) {
    this.onClose.emit(event);
  }

  onSubmit() {

    if (this.userForm.invalid) {
      this.utilService.validateAllFields(this.userForm);
      return;
    }

    var form = this.userForm;

    if (form.value.id != null) {
      const request: UpdateUserRequest =
      {
        ID: form.value.id,
        FULLNAME: form.value.fullName,
        USERNAME: form.value.username,
        PASSWORD: form.value.password,
        TK_DTHU: form.value.tkDt,
        EMAIL: form.value.email,
        DIEN_THOAI: form.value.dienthoai,
        PARENT: this.userId == "" || this.userId == null ? 0 : parseInt(this.userId),
        Roles: form.value.roles,
        QUYEN: form.value.roles.length == 1 && form.value.roles[0] == 0 ? 1 : 2
      };

      const req: UpdateUserReq = {
        req: request,
        onSuccess: (errorMessage: any) => {

          this.userStore.setFieldStore({ key: 'userList', data: [] })
          this.userStore.setFieldStore({ key: 'isGetAllData', data: false });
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
        }
      }


      this.userStore.updateUser(req);

    } else {
      const request: CreateUserRequest =
      {
        FULLNAME: form.value.fullName,
        USERNAME: form.value.username,
        PASSWORD: form.value.password,
        TK_DTHU: form.value.tkDt,
        EMAIL: form.value.email,
        DIEN_THOAI: form.value.dienthoai,
        PARENT: this.userId == "" || this.userId == null ? -1 : parseInt(this.userId),
        Roles: form.value.roles,
        QUYEN: form.value.roles.length == 1 && form.value.roles[0] == 0 ? 1 : 2
      };

      const req: CreateUserReq = {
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
            this.userForm.reset();
          }
          this.confirmModal.closeModal();
          //phục vụ cho mobile

          this.onSearchData.emit();
        }
      }

      this.userStore.createUser(req);
    }
  }

  hasErrorInput(controlName: string, errorName: string): boolean {
    const control = this.userForm.get(controlName);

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
    if (this.userForm.invalid) {
      this.utilService.validateAllFields(this.userForm);
      return;
    }
    if (this.userForm.value.id && this.fns['isUpdate'] == false) {
      this.messageService.add({
        severity: 'error',
        summary: 'Thất bại',
        detail: "Bạn không có quyền cập nhật người dùng này",
        life: notiTime
      });
    }
    if (this.userForm.value.id != null && this.userForm.value.id != undefined && this.userForm.value.id != null) {
      this.content = "Bạn có chắc chắn muốn cập nhật người dùng này không?";
      this.titlePopup = "Sửa người dùng"

    } else {
      this.content = "Bạn có chắc chắn muốn tạo mới người dùng này không?";
      this.titlePopup = "Tạo người dùng"

    }
    this.confirmModal.open();
  }

  onSearch(field: string) {
    const taxtCode = this.userForm.get(field)?.value;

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

        this.userForm.get('tenKh')?.setValue(item.tennnt);
        this.userForm.get('addressKh')?.setValue(address);
        this.error = '';
      }
    })
  }

  getList() {
    const userReq: SearchUserRequest = {
      Keyword: "",
      PageNumber: 1,
      PageSize: 100,
      Status: "",
      SortBy: "",
      SortDir: "",
      Type: "",
    }

    this.userStore.getUserList(userReq);
  }

  getRoleList() {
    const req: SearchRoleRequest = {
      Keyword: "",
      PageNumber: 1,
      PageSize: 10,
      Status: "",
      SortBy: "",
      SortDir: "",
    }
    this.roleStore.getRoleList(req);
  }

  getTkList() {
    const req: SearchTkRequest = {
      Keyword: "",
      PageNumber: 1,
      PageSize: 10,
      Status: "",
      SortBy: "",
      SortDir: "",
      Type: "9"
    }
    this.tkStore.getTks(req);
  }

  matchPasswordValidator(control: AbstractControl): ValidationErrors | null {
    if (!this.userForm) return null;
    const password = this.userForm.get('password')?.value;
    const confirm = control.value;

    if (password !== confirm) {
      return { passwordMismatch: true };
    }
    return null;
  }

  viewRole(item: any) {
    this.roleStore.getDetailRole(item.ID);
    this.isVisibleCreateRole = true;
    this.roleSelect?.hide();
  }

  getSelectedRoleNames(): string[] {
    const selectedIds = this.userForm.get('roles')?.value || [];
    return this.roleList
      .filter((r: any) => selectedIds.includes(r.ID))
      .map((r: any) => r.ROLE_NAME);
  }

  onShowModal() {
    this.confirmModalDelete.open();
  }

  handleDelete() {
    const ids = [this.currentUser?.U_ID];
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
        this.confirmModalDelete.closeModal();
        this.onClose.emit();
      },
      onError: (message: string) => {
        // this.getOrderList();
        this.messageService.add({
          severity: 'error',
          summary: 'Xóa thất bại',
          detail: message,
          life: notiTime
        });
        this.confirmModalDelete.closeModal();
        this.onClose.emit();
      }
    }
    this.userStore.delete(req);
  }
}
