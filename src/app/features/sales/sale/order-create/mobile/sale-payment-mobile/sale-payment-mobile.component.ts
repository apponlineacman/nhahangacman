import { AsyncPipe, Location, NgClass, NgIf } from '@angular/common';
import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { AmSelectComponent } from '@hello_nam/ui-sdk';
import { InputNumberModule } from 'primeng/inputnumber';
import { RegularPaymentComponentComponent } from '../../../components/regular-payment-component/regular-payment-component.component';
import { AmCheckboxComponent } from '@hello_nam/ui-sdk';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { MessageService } from 'primeng/api';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from 'app/core/services/api/auth.service';
import { FormatCurrencyPipe } from 'app/core/pipes/format-currency.pipe';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { NavigationStart, Router } from '@angular/router';
import { ToastModule } from 'primeng/toast';
import { filter, firstValueFrom } from 'rxjs';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { ProductStore } from 'app/core/stores/product.store';
import { SignalRService } from 'app/core/services/features/bill/bill.service';
import { OrderStore } from 'app/core/stores/sale.store';
import { BillService } from 'app/core/services/api/bill.service';
import { FloatLabelModule } from 'primeng/floatlabel';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { PrintPopupComponent } from '../../../order-data/components/print-popup/print-popup.component';
import { MobileStorage } from 'app/core/services/storage/mobile.service';

@UntilDestroy()
@Component({
  selector: 'app-sale-payment-mobile',
  imports: [PrintPopupComponent, FloatLabelModule, IconFieldModule, FormsModule, InputIconModule, InputNumberModule, InputTextModule, AmSelectComponent, ToastModule, NgIf, NgClass, ConfirmModalComponent, AmInputComponent, AsyncPipe, AmCheckboxComponent, AmButtonComponent, FormatCurrencyPipe],
  templateUrl: './sale-payment-mobile.component.html',
  styleUrl: './sale-payment-mobile.component.css'
})
export class SalePaymentMobileComponent extends RegularPaymentComponentComponent implements OnInit {
  router = inject(Router);
  messageService1 = inject(MessageService);
  @ViewChild('confirmModalOut') confirmModalOut!: ConfirmModalComponent;
  fn: any = {
    isSeePdfHddt: true,
    isPrintBill: true,
  }
  inputStyles = {
    'width': '160px',
    'text-align': 'right'
  }
  routes = {
    isSeePdfHddt: '/sale/printpdf',
    isPrintBill: '/bill/print',
  };

  override async ngOnInit() {
    this.keygaimStore.getSudungIntrust("CKS_REMOTE_USER");
    super.ngOnInit();
    this.fn = this.authService.checkPermissions(this.routes);
    this.signalService.startConnection()

    this.router.events
      .pipe(filter(event => event instanceof NavigationStart), untilDestroyed(this))
      .subscribe(event => {

        if (event.navigationTrigger === 'popstate') {
          // Đây là BACK thật từ mobile

          this.router.navigate(['/sale/create/saleing']); // trang bạn muốn
        }

      });


  }

  constructor(
    createOrderStore: CreateOrderStore,
    messageService: MessageService,
    keygaimStore: KeygaimStore,
    toastr: ToastrService,
    productStore: ProductStore,
    location: Location,
    router: Router,
    signalRService: SignalRService,
    orderStore: OrderStore,
    billService: BillService,
    authService: AuthService,
    mobileStorage: MobileStorage,

  ) {
    super(createOrderStore, messageService, keygaimStore, toastr, productStore, location, signalRService, orderStore, billService, authService, mobileStorage);

  }

  handleCheckout() {

  }

  override async onSubmit(isIntrust?: any, isMtt?: any) {
    await super.onSubmit(isIntrust, isMtt);
  }


  changeInvoiceTypesMobile($event: any) {
    if ($event.value == "DC" || $event.value == "TT") {
      this.router.navigate(["/sale/create/otherhd", $event.value])
    } else {
      this.createOrderStore.updateCartField({ key: 'invoiceType', value: "ROOT" });
      this.createOrderStore.updateCartField({ key: 'rootInvoiceId', value: "" });
      this.createOrderStore.updateCartField({ key: 'note', value: "" });
      this.createOrderStore.getCurrentCart();
    }
  }

  handleShowModal() {
    this.confirmModalOut.open();
  }

  async submit() {
    var currentCart = await firstValueFrom(this.createOrderStore.getCurrentCart$);
    this.createOrderStore.closeTab(currentCart);
    this.createOrderStore.setIsErrorIntrust(false);
    // await this.handleAddOrder();
    this.confirmModalOut.closeModal();
    this.router.navigate(['/sale/create/saleing']);
  }
  // @HostListener('window:popstate', ['$event'])
  // onPopState(event: any) {
  //   this.router.navigate(['/sale/create/saleing']);
  //   // Đây là nơi để xử lý: confirm, chặn back, hoặc navigate khác
  // }


}
