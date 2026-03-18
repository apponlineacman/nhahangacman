import { Component, DestroyRef, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { AmSelectComponent } from '@hello_nam/ui-sdk';
import { generateYears } from '@shared/utils/utils';
import { TKStore } from 'app/core/stores/tk.store';
import { ButtonModule } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';

@Component({
  selector: 'app-invoice-search-form',
  imports: [IconFieldModule,
    InputIconModule,
    InputTextModule, ButtonModule
    , 
    ReactiveFormsModule,
    FormsModule,
    AmButtonComponent,
    AmSelectComponent,
    AmInputComponent
  ],
  templateUrl: './invoice-search-form.component.html',
})
export class InvoiceSearchFormComponent implements OnInit {
  searchForm: FormGroup;
  searchText: any = '';
  years: any[] = [
  ];
  private destroyRef = inject(DestroyRef)

  defaultYear: any;
  filterByValue: any;
  year: any;

  filterBy = [
    { id: 1, name: 'Tên mẫu', value: 'TEN_KH' },
    { id: 2, name: 'Ký hiệu', value: 'MST_KH' },
    { id: 3, name: 'Mẫu số', value: 'DIA_CHI' },
  ]
  defaultFilterBy: any = this.filterBy[0];
  @Output() oFilter: EventEmitter<any> = new EventEmitter<any>();

  constructor(private fb: FormBuilder, private tkStore: TKStore) {
    this.searchForm = this.fb.group({
      keySearch: ['', Validators.maxLength(1000)],

    });
  }

  ngOnInit(): void {
    this.tkStore.getFinanceYears();
    this.tkStore.data$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(item => {
      this.years = generateYears(item);
      this.getDefaultMonthAndYear();
    });
  }

  changeTextSearch($event: any) {
    this.searchText = $event.trim();
  }
  onChange($event: any, type: string) {
    if (type == 'year') {
      this.year = $event.value;
    }
    else if (type == "filterBy") {
      this.filterByValue = $event.value;

    }
  }

  getDefaultMonthAndYear() {
    var date = new Date();
    this.defaultYear = this.years.find(item => item.value == date.getFullYear());
  }


  doFilter() {
    let searchText = this.searchText.trim();
    const request = {
      searchText: searchText,
      year: this.year,
      filterByType: this.filterByValue,
    }
    this.oFilter.emit(request);
  }
}
