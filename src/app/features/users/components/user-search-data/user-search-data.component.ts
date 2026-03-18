import { DatePipe } from '@angular/common';
import { Component, DestroyRef, EventEmitter, inject, Output } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { AmSelectComponent } from '@hello_nam/ui-sdk';
import { ButtonModule } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
@Component({
  selector: 'app-user-search-data',
  imports: [SelectModule,
    ButtonModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule, ButtonModule,
    ReactiveFormsModule,
    FormsModule,
    AmButtonComponent,
    AmSelectComponent,
    AmInputComponent,
  ],
  templateUrl: './user-search-data.component.html',
  styleUrl: './user-search-data.component.css',
  providers: [DatePipe]
})
export class UserSearchDataComponent {
  headerTitleDialog: string = "Tạo nhóm khách hàng"
  isVisible: boolean = false;
  private destroy = inject(DestroyRef);
  categoryList: any;
  filterByGroup: any;

  defaultYear: any;
  year: any;
  filterBy = [
    { id: 1, name: 'Họ và tên', value: 'FULLNAME' },
    { id: 2, name: 'Tên đăng nhập', value: 'USERNAME' },
    { id: 3, name: 'Email', value: 'EMAIL' },
  ]

  defaultFilterBy: any = this.filterBy[0];


  filterByValue: any = this.filterBy[0];

  searchForm: FormGroup;
  searchText: any = '';

  @Output() oFilter: EventEmitter<never> = new EventEmitter<never>();

  constructor(
    private fb: FormBuilder,
    private datePipe: DatePipe,
  ) {
    this.searchForm = this.fb.group({
      keySearch: ['', Validators.maxLength(1000)],
    });

  }

  ngOnInit(): void {

  }


  get categoryOptionsWithAll(): any {
    return [
      { MA_NHOM: '', TEN_NHOM: 'Tất cả' },
      ...this.categoryList
    ];
  }


  doFilter() {
    let searchText = this.searchText;

    const request: any = {
      searchText: searchText,
      filterByType: this.filterByValue,
    }

    //tập hợp giá trị để truyền object vào emit function này
    this.oFilter.emit(request);
  }



  onChange($event: any, type: string) {
    if (type == "filterBy") {
      this.filterByValue = $event;
    }
  }

  changeTextSearch($event: any) {
    this.searchText = $event.trim();
  }

  removeFilter() {
    this.defaultFilterBy = this.filterBy[0];
    this.filterByValue = 'FULLNAME';
    this.searchText = "";
    let searchText = this.searchText;

    const request: any = {
      searchText: searchText,
      filterByType: this.filterByValue,
    }

    //tập hợp giá trị để truyền object vào emit function này
    this.oFilter.emit(request);
  }

  onHide($event: any) {
    this.isVisible = $event;
  }
}
