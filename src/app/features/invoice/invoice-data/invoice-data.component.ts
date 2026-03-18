import { Component, Inject, OnInit, ViewChild } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { TableModule } from 'primeng/table';
import { InvoiceSearchFormComponent } from "../invoice-search-form/invoice-search-form.component";
import { Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { SearchInvoiceRequest } from '../../../core/models/request/invoice/invoice-request';
import { AsyncPipe, NgIf } from '@angular/common';
import { LoadingService } from '../../../core/services/loading.service';
import { InvoiceStore } from '../../../core/stores/invoice.store';
import { InvoiceResponse } from '../../../core/models/response/invoice/invoice-response';
import { AmButtonComponent, TableConfig } from '@hello_nam/ui-sdk';
import { AmPaginationComponent } from '@hello_nam/ui-sdk';
import { AmTableComponent_,  } from '@shared/components/table/am-table/am-table.component';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-invoice-data',
  imports: [CardModule,
    TableModule,
    ButtonModule,
    PaginatorModule,
    InvoiceSearchFormComponent,
    RouterLink,
    NgIf,
    AsyncPipe,
    AmButtonComponent,
    AmPaginationComponent,
    AmTableComponent_,
    ConfirmModalComponent
  ],
  templateUrl: './invoice-data.component.html',
  styleUrl: './invoice-data.component.css'
})
export class InvoiceDataComponent implements OnInit {
  @ViewChild('confirmModal') confirmModal!: ConfirmModalComponent;
  dataInvoiceVm$: Observable<any>;
  page = 1;
  pageSize = 10;
  visible :boolean = false;
  formSearchValue: any;
  itemToDelete:any;
  invoices: Array<Invoice> = [
    { id: '1', name: 'Hóa đơn bán hàng', type: 'BH' },
    { id: '2', name: 'Hóa đơn giá trị gia tăng', type: 'GTGT' },
    { id: '3', name: 'Hóa đơn giá trị gia tăng 1', type: 'GTGT' },
    { id: '4', name: 'Hóa đơn giá trị gia tăng 1', type: 'GTGT' },
    { id: '5', name: 'Hóa đơn giá trị gia tăng 1', type: 'GTGT' },
  ];
  first: any = 0;
  rows: any = 10;

  columns = [
    { id: 1, title: 'STT', isShow: true, className: 'w-[70px]', field: '', type:'stt' },
    { id: 2, title: 'Tên mẫu', isShow: true, className: '', field: 'TemplateName' },
    { id: 3, title: 'Ký hiệu', isShow: true, className: 'cell-kyhieu ', field: '' },
    { id: 4, title: 'Mẫu', isShow: true, className: 'cell-mau', field: '',},
    { id: 5, title: 'Sử dụng', isShow: true, className: 'w-[135px]', field: '' },
    // { id: 6, title: 'Chức năng', isShow: true, className: 'w-[305px]', field: '' , type: 'fn'},
  ]
  selectedItems: any[] = [];

  tableConfig: TableConfig = {
    isSortIconColumn: false,
    isCheckbox: true,
    columns: this.columns,
    isCaption: true
  };
  
  constructor(
    private invoiceStore: InvoiceStore,
    private router: Router,
    @Inject(LoadingService) private loadingService: LoadingService
  ) {
    this.dataInvoiceVm$ = this.invoiceStore.dataInvoiceVm$;
  }

  ngOnInit(): void {
    this.getInvoiceList();
  }

  async getInvoiceList() {
    this.loadingService.show();
    const invoiceRequest: SearchInvoiceRequest = {
      PageNumber: this.page,
      PageSize: this.pageSize,
      Keyword: this.formSearchValue,
      SortBy: "",
      SortDir: "",
      Status: "",
      type: "1"
    }
    this.invoiceStore.getInvoiceList(invoiceRequest);
    this.loadingService.hide();
  }

  onPageChange(paginatorState: PaginatorState): void {
    this.page = paginatorState.page || 0;
    this.pageSize = paginatorState.rows || 10;
    this.getInvoiceList();
  }

  doFilter(event: any) {
    this.formSearchValue = event;
    this.getInvoiceList();
  }

  goToUpdate(invoice: InvoiceResponse) {
    void this.router.navigate(['invoice', 'edit', invoice?.Id]);
  }
  
  getSelectedRows(rows: any) {
    this.selectedItems = rows;
  }

  onShowModal(item: any) {
    this.itemToDelete = item;
    this.visible = !this.visible;
    this.confirmModal.open();
  }

  handleDeleteTemplate() {
    
  }
}

interface Invoice {
  id: string;
  name: string;
  type: string;
}