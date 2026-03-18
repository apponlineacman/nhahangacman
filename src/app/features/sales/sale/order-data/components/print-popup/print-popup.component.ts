import { AfterViewInit, Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, Output, ViewChild, ViewEncapsulation } from '@angular/core';
import { AmDialogComponent } from '@hello_nam/ui-sdk';
import { AsyncPipe, DatePipe, NgIf } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { Observable } from 'rxjs';
import { AmTableComponent_,  } from '@shared/components/table/am-table/am-table.component';
import { OrderCreateReq, PrintPdfReq } from 'app/core/models/request/sale/create-order-request';
import { billTypes } from 'app/core/constant/constant';
import { MessageService } from 'primeng/api';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { AuthService } from 'app/core/services/api/auth.service';
import { ToastModule } from 'primeng/toast';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AuthStore } from 'app/core/stores/auth.store';
import { FormatCurrencyPipe } from 'app/core/pipes/format-currency.pipe';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { OrderDetailMobileComponent } from '../../../order-detail/mobile/order-detail-mobile/order-detail-mobile.component';
import { OrderStore } from 'app/core/stores/sale.store';
import { InvoiceService } from 'app/core/services/api/invoice.service';
import { BillService } from 'app/core/services/api/bill.service';
import { SignalRService } from 'app/core/services/features/bill/bill.service';
import { CusStorageManager } from 'app/core/services/storage.service';
import { getKeyStorage, notiTime } from '@shared/utils/utils';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputIconModule } from 'primeng/inputicon';
import { FormsModule } from '@angular/forms';
import { IconFieldModule } from 'primeng/iconfield';
import { InputTextModule } from 'primeng/inputtext';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';


@UntilDestroy()
@Component({
  selector: 'app-print-popup',
  standalone: true,
  imports: [
    AmDialogComponent, ButtonModule,
    CardModule,
    TableModule,
    NgIf,
    ButtonModule,
    AsyncPipe,
    NgxExtendedPdfViewerModule,
    ToastModule,
    FloatLabelModule,
    InputIconModule,
    InputTextModule,
    FormsModule
    , IconFieldModule,
  ],
  templateUrl: './print-popup.component.html',
  styleUrl: './print-popup.component.css',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  encapsulation: ViewEncapsulation.None
})
export class PrintPopupComponent implements AfterViewInit {
  @Input() headerTitle: string = "Xem hóa đơn";
  @Input() isVisible: boolean = false;

  @Output() onClose = new EventEmitter<void>();
  dialogStyle = {
    width: '70rem',
  }

  dataOrderVm$: Observable<any>;

  isMobile: boolean = window.innerWidth <= 768;


  id: string = "";
  @ViewChild('input', { static: false }) inputEl!: ElementRef;
  @ViewChild('popupPincode') popupPincode!: ConfirmModalComponent;


  constructor(
    private route: Router,
    private activeRoute: ActivatedRoute,
    private orderStore: OrderStore,
    private invoiceService: InvoiceService,
    private billService: BillService,
    private signalRService: SignalRService,
    private messageService: MessageService,
    private keyGaimStore: KeygaimStore,
    private authService: AuthService,
    private authStore: AuthStore,
    private createOrderStore: CreateOrderStore

  ) {
    this.authStore.setTimeout("order");
    this.dataOrderVm$ = this.orderStore.dataOrderVm$;
  }

  get pdfScale() {
    return window.innerWidth < 768 ? 100: 100;
  }

  ngAfterViewInit(): void {

  }

  downloadInMobile() {
  }

  ngOnInit(): void {
  }

  onHide($event: any) {
    this.onClose.emit();
    this.orderStore.setFieldStore({ key: 'base64Url', data: null })
  }
  closeModal() {
    this.isVisible = !this.isVisible;
  }



}
