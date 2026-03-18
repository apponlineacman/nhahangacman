import { Component, OnInit } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { HeaderSectionComponent } from '../components/header-section/header-section.component';
import { Observable } from 'rxjs';
import { SearchInvoiceRequest } from '../../../core/models/request/invoice/invoice-request';
import { AsyncPipe, NgFor, NgIf, NgStyle } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CreateInvoiceRequest } from '../../../core/models/request/invoice/create-invoice-request';
import { UtilService } from '../../../core/services/util.service';
import { MessageService } from 'primeng/api';
import { MessagesModule } from 'primeng/messages';
import { ToastModule } from 'primeng/toast';
import { InvoiceStore } from '../../../core/stores/invoice.store';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { AmSelectComponent } from '@hello_nam/ui-sdk';
import { AmPaginationComponent } from '@hello_nam/ui-sdk';

@Component({
  selector: 'app-invoice-create',
  imports: [CardModule,
    ButtonModule,
    InputTextModule,
    DropdownModule,
    PaginatorModule,
    HeaderSectionComponent,
    NgIf,
    NgFor,
    AsyncPipe,
    NgStyle,
    MessagesModule,
    ToastModule,
    ReactiveFormsModule,
    AmButtonComponent,
    AmSelectComponent,
    AmPaginationComponent
  ],
  templateUrl: './invoice-create.component.html',
  styleUrl: './invoice-create.component.css',
})
export class InvoiceCreateComponent implements OnInit {
  createForm: FormGroup;
  dataDefaultInvoiceVm$: Observable<any>;
  page = 1;
  pageSize = 10;
  formSearchValue: any = '';
  selectedTemplate: any;
  isActive: boolean = false;
  border: any = "border: 2px solid rgb(164, 164, 255);"
  selectedId: any = ""

  constructor(
    private invoiceStore: InvoiceStore,
    private fb: FormBuilder,
    private utilService: UtilService,
    private messageSerivce: MessageService
  ) {

    this.dataDefaultInvoiceVm$ = this.invoiceStore.dataDefaultInvoiceVm$;
    this.createForm = this.fb.group({
      templateName: ['', [Validators.maxLength(1000), Validators.required]],
    });
  }

  typeInvoices: Array<any> = [
    { name: 'Hóa đơn GTGT', value: '1' },
    { name: 'Hóa đơn BH', value: '2' },
    { name: 'Vé điện tử', value: '3' }
  ];
  filterValue:any = this.typeInvoices[1];
  selectType: any = this.filterValue.value;


  selectRows: Array<any> = [
    { name: '5', value: '5' },
    { name: '20', value: '20' },
    { name: '30', value: '30' },
    { name: '50', value: '50' },
    { name: '100', value: '100' },
  ];

  first: any = 1;

  ngOnInit(): void {
    this.getDefaultInvoice()
  }

  handleSelectType(event: any) {

    this.selectType = event.value;
    

    this.getDefaultInvoice();
  }

  handleSubmit() {
    if (this.createForm.invalid) {
      this.utilService.validateAllFields(this.createForm);
      return;
    }

    if (!this.selectedId) {
      this.messageSerivce.add({
        severity: 'error',
        summary: 'Lỗi validate',
        detail: "Bạn chưa chọn mẫu hóa đơn!",
        life: 1000
      })
      return;
    }
    let request: CreateInvoiceRequest = {
      invoiceTemplateId: this.selectedId,
      templateName: this.createForm.get('templateName')?.value
    }

    this.invoiceStore.createInvoice(request);
  }

  handleClickInvoice(id: any) {
    this.selectedId = id;
    
  }

  getDefaultInvoice() {
    let invoiceRequest: SearchInvoiceRequest = {
      PageNumber: this.page,
      PageSize: this.pageSize,
      Keyword: this.formSearchValue,
      SortBy: "",
      SortDir: "",
      Status: "",
      type: this.selectType
    }
    this.invoiceStore.getInvoiceListDefault(invoiceRequest);
  }

  onPageChange(paginatorState: PaginatorState): void {
    this.page = paginatorState.page || 0;
    this.pageSize = paginatorState.rows || 10;
    this.getDefaultInvoice();
  }

  hasErrorInput(controlName: string, errorName: string): boolean {
    const control = this.createForm.get(controlName);
    if (control == null) {
      return false;
    }
    return (control.dirty || control.touched) && control.hasError(errorName);
  }
}
