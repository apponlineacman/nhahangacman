
import { AsyncPipe, DatePipe, NgClass, NgIf, NgStyle } from '@angular/common';
import { Component, DestroyRef, EventEmitter, inject, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { AmSelectComponent } from '@hello_nam/ui-sdk';
import { generateYears, getDefaultYear, notiTime } from '@shared/utils/utils';
import { SearchCategoryRequest } from 'app/core/models/request/sale/category/search-category-request';
import { AuthService } from 'app/core/services/api/auth.service';
import { CategoryStore } from 'app/core/stores/category.store';
import { CustomerStore } from 'app/core/stores/customer.store';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { TKStore } from 'app/core/stores/tk.store';
import { UnitStore } from 'app/core/stores/unit.store';
import { ProductCategoryModalComponent } from 'app/features/sales/category/product-category/product-category-modal/product-category-modal.component';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { combineLatest, Observable } from 'rxjs';

@Component({
  selector: 'app-product-search-data',
  imports: [
    SelectModule,
    ButtonModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule, ButtonModule,
    ReactiveFormsModule,
    FormsModule,
    AmButtonComponent,
    AmSelectComponent,
    AmInputComponent,
    NgIf,
    AsyncPipe,
    NgClass,
    ProductCategoryModalComponent,
    NgStyle
  ],
  templateUrl: './product-search-data.component.html',
  styleUrl: './product-search-data.component.css',
  providers: [DatePipe]

})
export class ProductSearchDataComponent {
  isVisible: boolean = false;
  dataKeyGaimVm$: Observable<any>;
  headerTitleDialog: string = "";
  years = [
    { id: 1, name: '2025', value: 2025 }
  ];
  year: any;
  defaultYear: any;
  dataCategoryVm$: Observable<any>;
  categoryList: any;
  filterByGroup: any;
  private destroy = inject(DestroyRef);
  filterBy = [
    { id: 1, name: 'Tên hàng', value: 'TEN_VT' },
    { id: 2, name: 'Mã hàng', value: 'MA_VT' },
    { id: 3, name: 'Ghi chú', value: 'GHICHU' },
  ]
  defaultFilterGroup: any = '';
  defaultFilterBy: any = this.filterBy[0];

  // defaultStartDate: null | string = "";
  // defaultEndDate: null | string = "";

  // startDate!: string | null;
  // endDate!: string | null;

  filterByValue: any = this.filterBy[0];
  isMobile: any = window.innerWidth <= 768;
  searchForm: FormGroup;
  searchText: any = '';

  @Output() oFilter: EventEmitter<never> = new EventEmitter<never>();

  fns: any = {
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
    private datePipe: DatePipe,
    private customerStore: CustomerStore,
    private categoryStore: CategoryStore,
    private keygaimStore: KeygaimStore,
    private tkStore: TKStore,
    private authService: AuthService,
    private messageService: MessageService,
    private donviStore: UnitStore
  ) {
    this.keygaimStore.getConfigPhienBan("PHIENBAN");
    this.keygaimStore.getConfigMauKyHieu("MAUKIHIEU_HOADON");

    this.searchForm = this.fb.group({
      keySearch: ['', Validators.maxLength(1000)],
    });

    this.dataCategoryVm$ = this.categoryStore.dataCategoryVm$;
    this.dataKeyGaimVm$ = this.keygaimStore.dataKeygaimVm$;
    this.fns = this.authService.checkPermissions(this.routes);
    this.isMobile = window.innerWidth <= 768;

  }

  ngOnInit() {

    this.tkStore.getFinanceYears();


    this.tkStore.data$.pipe(takeUntilDestroyed(this.destroy)).subscribe((item) => {
      this.donviStore.info$.pipe(takeUntilDestroyed(this.destroy)).subscribe(x => {
        this.years = generateYears(item);
        this.defaultYear = getDefaultYear(this.years, x);
      })
    });

    combineLatest([
      this.categoryStore.categoryList$,
      this.categoryStore.getCurrentMaNhom$,
    ])
      .pipe(
        takeUntilDestroyed(this.destroy)
      )
      .subscribe(([categorylist, currentMaNhom]) => {
        this.categoryList = [
          { MA_NHOM: '', LABEL: 'Tất cả' },
          ...categorylist.map(c => ({
            ...c,
            LABEL: `${c.MA_NHOM} - ${c.TEN_NHOM}`
          }))
        ];

        this.defaultFilterGroup = this.categoryList[0]?.MA_NHOM;

        if (currentMaNhom != null && currentMaNhom != undefined && currentMaNhom != '') {
          this.defaultFilterGroup = this.categoryList.find((x: any) => x.MA_NHOM == currentMaNhom)?.MA_NHOM;
        }
      });

  }

  searchCategoryList() {
    //write a api to get the config Account name
    const req: SearchCategoryRequest = {
      PageNumber: 1,
      PageSize: 100000,
      Keyword: "",
      SortBy: "",
      SortDir: "",
      Status: "",
      Type: "SP"
    }
    this.defaultFilterGroup = "";
    this.categoryStore.getCategoryList(req);
  }


  get categoryOptionsWithAll(): any {
    return [
      { MA_NHOM: '', TEN_NHOM: 'Tất cả' },
      ...this.categoryList
    ];
  }


  // startDateChange(event: any) {
  //   this.startDate = this.convertDateFormat(event);
  // }

  // endDateChange(event: any) {
  //   this.endDate = this.convertDateFormat(event);
  // }

  doFilter() {
    let searchText = this.searchText;

    const request: any = {
      searchText: searchText,
      filterByType: this.filterByValue,
      filterByGroup: this.filterByGroup,
      year: this.year ?? new Date().getFullYear()
    }
    //tập hợp giá trị để truyền object vào emit function này
    this.oFilter.emit(request);
  }

  convertDateFormat(date: string) {
    const formattedDate = this.datePipe.transform(date, 'yyyy-MM-dd');
    return formattedDate;
  }

  onChange($event: any, type: string) {
    if (type == "group") {
      this.filterByGroup = $event;
      this.doFilter();
    } else if (type == "filterBy") {
      this.filterByValue = $event;
    } else if (type == "year") {
      this.year = $event.value;
    }
  }

  changeTextSearch($event: any) {
    this.searchText = $event.trim();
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
      this.isVisible = true;
      this.headerTitleDialog = "Tạo nhóm hàng";
      this.categoryStore.setCurrentCategory(null);
    } else if (type == 'edit') {
      this.isVisible = true;
      this.headerTitleDialog = "Sửa nhóm hàng";
      this.categoryStore.getDetailCategory(data?.ID);
    }
  }

  onHide($event: any) {
    this.isVisible = $event;
  }

  showDropdown(event: any) {
  }

  removeFilter() {
    let searchText = "";
    let filterByValue = this.filterBy[0];
    let filterByGroup = "";

    this.defaultFilterGroup = "";
    this.defaultFilterBy = { ...this.filterBy[0] };
    // this.defaultYear = {...getDefaultYear(this.years, this.x)};

    this.searchText = "";
    this.filterByValue = this.filterBy[0];
    this.filterByGroup = "";
    this.year = this.defaultYear.value;

    const request: any = {
      searchText: searchText,
      filterByType: filterByValue,
      filterByGroup: filterByGroup,
      year: this.year ?? this.defaultYear?.value
    }

    //tập hợp giá trị để truyền object vào emit function này
    this.oFilter.emit(request);
  }
}
