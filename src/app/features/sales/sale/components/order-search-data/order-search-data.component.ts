import { Component, DestroyRef, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AsyncPipe, DatePipe, NgIf } from '@angular/common';
import { SelectModule } from 'primeng/select';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { AmDatepickerComponent } from '@hello_nam/ui-sdk';
import { AmSelectComponent } from '@hello_nam/ui-sdk';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { OrderStore } from 'app/core/stores/sale.store';
import { TKStore } from 'app/core/stores/tk.store';
import { generateYears } from '@shared/utils/utils';
import { AmSelectLevelComponent } from '@shared/components/select/am-select-level/am-select-level.component';
import { UserStore } from 'app/core/stores/user.store';
import { SearchUserRequest } from 'app/core/models/request/user/user-search-request';
import { Observable } from 'rxjs';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { ToastrService } from 'ngx-toastr';


@UntilDestroy()
@Component({
  selector: 'app-order-search-data',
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
    AmDatepickerComponent,
    NgIf,
    AmSelectLevelComponent,
    AsyncPipe
  ],
  templateUrl: './order-search-data.component.html',
  styleUrl: './order-search-data.component.css',
  providers: [DatePipe]
})
export class OrderSearchDataComponent implements OnInit {
  private destroyRef = inject(DestroyRef)
  defaultYear: any;
  dataUser$: Observable<any>;
  isChangeDropdown: boolean = false;
  defaultMonth: any;
  years: any[] = [
  ];

  months = [
    { id: 0, name: 'All', value: 0 },
    { id: 1, name: '1', value: 1 },
    { id: 2, name: '2', value: 2 },
    { id: 3, name: '3', value: 3 },
    { id: 4, name: '4', value: 4 },
    { id: 5, name: '5', value: 5 },
    { id: 6, name: '6', value: 6 },
    { id: 7, name: '7', value: 7 },
    { id: 8, name: '8', value: 8 },
    { id: 9, name: '9', value: 9 },
    { id: 10, name: '10', value: 10 },
    { id: 11, name: '11', value: 11 },
    { id: 12, name: '12', value: 12 },
  ]

  filterBy = [
    { id: 1, name: 'Tên kh', value: 'TEN_KH' },
    { id: 2, name: 'MST', value: 'MST_KH' },
    { id: 3, name: 'Địa chỉ', value: 'DIA_CHI' },
    { id: 4, name: 'Điện thoại', value: 'TEL' },
    { id: 5, name: 'CCCD', value: 'CCCD' },
    { id: 6, name: 'Số hđ', value: 'SO_HD' },
    { id: 7, name: 'Username', value: 'USER_NAME' },
    // { id: 7, name: 'Tên nhân viên', value: 'TEN_NV' },
  ]
  statusBy = [
    { id: 1, name: 'Thanh toán', value: '1' },
    { id: 2, name: 'Hủy', value: '2' },
  ]

  fakeData = [
    { id: 1, FULLNAME: 'ACMAN', value: '1', CAP: 1, ID_MA: '1_01' },
    { id: 2, FULLNAME: 'Ngo xuan cuong', value: '2', CAP: 1, ID_MA: '1_02' },
    { id: 3, FULLNAME: 'Hoa don', value: '3', CAP: 2, ID_MA: '1_02_02' },
    { id: 4, FULLNAME: 'Giam doc', value: '10', CAP: 2, ID_MA: '1_02_01' },
  ]

  defaultFilterBy: any = this.filterBy[0];
  defaultStatus: any = this.statusBy[0];

  defaultStartDate: null | any = "";
  defaultEndDate: null | any = "";

  startDate!: string | null;
  endDate!: string | null;
  month!: string;
  year!: string;
  filterByValue: string = "TEN_KH";
  userId: string = '';
  status: any;

  searchForm: FormGroup;
  searchText: any = '';

  @Output() oFilter: EventEmitter<never> = new EventEmitter<never>();

  constructor(private toast:ToastrService,private fb: FormBuilder, private datePipe: DatePipe, private orderStore: OrderStore, private tkStore: TKStore, private userStore: UserStore) {
    this.searchForm = this.fb.group({
      keySearch: ['', Validators.maxLength(1000)],
    });

    this.dataUser$ = this.userStore.dataUserVm$;
  }

  ngOnInit(): void {
    this.tkStore.getFinanceYears();
    this.tkStore.data$.pipe(untilDestroyed(this)).subscribe(item => {
      this.years = generateYears(item);
      // this.getDefaultMonthAndYear();
      this.getDefaulFilter();
    });
    this.getUserData();
    this.doFilter();

  }

  startDateChange(event: any) {
    this.defaultMonth = event;
    this.month = "";
    this.startDate = this.convertDateFormat(event);
  }

  endDateChange(event: any) {
    this.defaultMonth = event;
    this.month = "";
    this.endDate = this.convertDateFormat(event);
  }

  doFilter() {
    let searchText = this.searchText;
    let startDate = this.startDate;
    let endDate = this.endDate;
    let status = this.status;

    if(startDate!='' && endDate!=''){
      if(startDate?.split('-')[0]!=endDate?.split('-')[0]){
        this.toast.error("Dữ liệu chỉ lọc theo 1 năm tài chính!")
      }
    }


    // if (startDate == undefined) {
    //   startDate = this.convertDateFormat(this.defaultStartDate.toDateString())
    // }

    // if (endDate == undefined) {
    //   endDate = this.convertDateFormat(this.defaultEndDate.toDateString())
    // }

    const request: any = {
      searchText: searchText,
      startDate: startDate,
      endDate: endDate,
      year: this.year,
      month: this.month,
      filterByType: this.filterByValue,
      userId: this.userId,
      status: this.status
    }

    //tập hợp giá trị để truyền object vào emit function này
    this.oFilter.emit(request);
  }

  removeFilter() {
    let searchText = "";
    let startDate = "";
    let endDate = "";
    let month = "";

    this.defaultMonth = "";
    this.defaultStartDate = "";
    this.defaultEndDate = "";
    this.searchText = "";
    this.defaultMonth = "";

    const request: any = {
      searchText: searchText,
      startDate: startDate,
      endDate: endDate,
      year: this.year,
      month: month,
      filterByType: this.filterByValue,
      userId: this.userId,
      status: this.status
    }

    //tập hợp giá trị để truyền object vào emit function này
    this.oFilter.emit(request);
  }

  convertDateFormat(date: any) {
    const formattedDate = this.datePipe.transform(date, 'yyyy-MM-dd');
    return formattedDate;
  }

  onChange($event: any, type: string) {
    if (type == 'year') {
      this.year = $event.value;
    } else if (type == 'month') {
      this.month = $event.value;
      this.defaultStartDate = $event.value;
      this.defaultEndDate = $event.value;
      this.startDate = null,
        this.endDate = null;
    } else if (type == "filterBy") {
      this.filterByValue = $event.value;
      if ($event.value == "TEN_NV") {
        this.isChangeDropdown = true;
      } else {
        this.isChangeDropdown = false;
      }
    } else if (type == "userId") {
      this.userId = $event.U_ID;
    }
  }

  onChangeStatus($event: any) {
    this.status = $event.value;
  }

  // getDefaultMonthAndYear() {
  //   var date = new Date();
  //   this.defaultYear = this.years.find(item => item.value == date.getFullYear());
  //   // this.defaultMonth = this.months.find(item => item.value == date.getMonth() + 1);
  // }
  getDefaulFilter() {
    var date = new Date();
    this.defaultYear = this.years.find(item => item.value == date.getFullYear());
    this.defaultStartDate = date;
    this.defaultEndDate = date;
    this.startDate = this.convertDateFormat(date);
    this.endDate = this.convertDateFormat(date);
  }

  changeTextSearch($event: any) {
    this.searchText = $event.trim();
  }

  getUserData() {
    const req: SearchUserRequest = {
      PageNumber: 1,
      PageSize: 1000,
      Keyword: "",
      SortBy: "",
      SortDir: "",
      Status: "",
    }

    this.userStore.getUserList(req);
  }
}
