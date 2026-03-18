import { DatePipe } from '@angular/common';
import { Component, DestroyRef, EventEmitter, inject, Input, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { AmDialogComponent } from '@hello_nam/ui-sdk';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { AmSelectComponent } from '@hello_nam/ui-sdk';
import { InputIconModule } from 'primeng/inputicon';

@Component({
  selector: 'app-user-data-filter-mobile',
  imports: [AmDialogComponent,AmSelectComponent,AmInputComponent, InputIconModule,AmButtonComponent],
  templateUrl: './user-data-filter-mobile.component.html',
  styleUrl: './user-data-filter-mobile.component.css',
  providers: [DatePipe]
})
export class UserDataFilterMobileComponent {
  headerTitleDialog: string = "Tạo nhóm khách hàng"
  @Input() isVisible: boolean = false;
  @Output() onClose: EventEmitter<any> = new EventEmitter<any>;
  private destroy = inject(DestroyRef);
  categoryList: any;
  filterByGroup: any;
  dialogStyle = {
    width: '55rem'
  }
  defaultYear: any;
  year: any;
  filterBy = [
    { id: 1, name: 'Tên đầy đủ', value: 'FULLNAME' },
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

    this.onClose.emit();
  }



  onChange($event: any, type: string) {
    if (type == "filterBy") {
      this.filterByValue = $event;
    }
  }

  changeTextSearch($event: any) {
    this.searchText = $event.trim();
  }


  onHide($event: any) {
    this.isVisible = $event;
  }
}
