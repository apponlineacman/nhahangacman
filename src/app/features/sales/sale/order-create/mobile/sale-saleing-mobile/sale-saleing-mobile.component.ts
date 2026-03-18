import { ChangeDetectorRef, Component, OnInit, ViewChild, ViewContainerRef } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { InputIconModule } from 'primeng/inputicon';
import { AsyncPipe, NgClass, NgFor, NgIf } from '@angular/common';
import { ProductCardOrderMobileComponent } from '../components/product-card-order-mobile/product-card-order-mobile.component';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { combineLatest, filter, firstValueFrom, Observable } from 'rxjs';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { RegularPaymentComponentComponent } from '../../../components/regular-payment-component/regular-payment-component.component';
import { FormatCurrencyPipe } from 'app/core/pipes/format-currency.pipe';
import { ChangeStatusOrder, OrderStore } from 'app/core/stores/sale.store';
import { MessageService } from 'primeng/api';
import { ExtrainfoCustomerComponent } from '../../../components/extrainfo-customer/extrainfo-customer.component';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { ToastrService } from 'ngx-toastr';
import { maxOrder, notiTime } from '@shared/utils/utils';
import { AuthStore } from 'app/core/stores/auth.store';
import { ProductStore } from 'app/core/stores/product.store';
import { KeygaimStore } from 'app/core/stores/keygaim.store';

@UntilDestroy()
@Component({
  selector: 'app-sale-saleing-mobile',
  imports: [ExtrainfoCustomerComponent, AsyncPipe, NgClass, ConfirmModalComponent, AmInputComponent, InputIconModule, NgFor, ProductCardOrderMobileComponent, NgIf, ConfirmModalComponent, FormatCurrencyPipe],
  templateUrl: './sale-saleing-mobile.component.html',
  styleUrl: './sale-saleing-mobile.component.css'
})
export class SaleSaleingMobileComponent implements OnInit {
  @ViewChild('confirmModal') confirmModal!: ConfirmModalComponent;
  @ViewChild('confirmModalDelete') confirmModalDelete!: ConfirmModalComponent;
  dataCreateOrderVm$: Observable<any>;
  totalPrice: number = 0;
  totalQuantity: string = "0";
  totalCk: number = 0;
  isVisibleExtra: boolean = false;
  headerTitleDialogExtra: string = "Sửa thông tin khách hàng trên hóa đơn";
  isVisible: boolean = false;
  content: string = "Bạn có chắc muốn hủy hóa đơn này không?";

  dataVm$: Observable<any>;
  zero: number = 0;
  currentCart: any;
  noteOrder: any = "";
  errorMesage: any = '';

  totalCart: any;


  //for save temp order
  thueSuatAmount: any;


  constructor(private keygaimStore: KeygaimStore, private productStore: ProductStore, private authStore: AuthStore, private toastr: ToastrService, private view: ViewContainerRef, private messageService: MessageService, private router: Router, private createOrderStore: CreateOrderStore, private orderStore: OrderStore, private cdr: ChangeDetectorRef) {
    this.authStore.setTimeout("sale-create");

    this.dataVm$ = this.createOrderStore.dataSearchVm$;
    this.dataCreateOrderVm$ = this.createOrderStore.dataCreateOrderVm$;

    this.createOrderStore.totalCart$.pipe(untilDestroyed(this)).subscribe(item => {
      this.totalCart = item;
    })

    this.keygaimStore.getConfigFormat5111("FormatNumber5111");
    this.keygaimStore.getConfigDvtQd("DVT_QUYDOI");
    this.keygaimStore.getConfigTonKho("SHOP_TONKHO");
  }

  ngOnInit(): void {
    this.caculateInforPayment();

    this.router.events
      .pipe(filter(event => event instanceof NavigationStart), untilDestroyed(this))
      .subscribe(event => {
        if (event.navigationTrigger === 'popstate') {
          // Đây là BACK thật từ mobile

          this.router.navigate(['/sale']); // trang bạn muốn
        }

      });



  }

  onHide($event: any) {
    this.isVisible = $event;
    this.errorMesage = "";
  }

  handleFocus() {
    this.router.navigate(['/sale/create/search-product', '1']);
  }


  handleClickItem(item: any) {
    this.router.navigate(['/sale/create/product-detail', item.ID], { state: { item } });
  }

  handleCheckout() {
    this.router.navigate(['/sale/create/payment']);
  }

  deleteOrder(cart: any, event: any) {
    //before closing the tab, we need to check if the current tab has data 
    if (cart?.customer?.ID != null && cart?.items?.length > 0) {
      //showw a confirmation dialog
      this.currentCart = cart;
      this.content = `Bạn nhập lý do hủy hóa đơn <span class='text-red-500 text-md font-bold'> ${cart?.code}</span>`;
      this.confirmModal.open();
      return;
    }

    //if click oke then send a request to the server to delete the order
    //then close the tab on the client side
    this.createOrderStore.closeTab(cart);
    this.cdr.detectChanges();
    this.createOrderStore.isOverflowView();
  }


  navigateTo() {
    this.router.navigate(['/sale/create/carts']).then(res => {
    }).catch(err => {
      console.error('NAV ERROR', err);
    });
    this.router.navigate(['/sale/create/carts']);

  }

  editInfor() {
  }

  showCustomerModal(item: any) {
    if (item == "1") {
      //là khách lẻ
      this.router.navigate(['/sale/create/search-customer', '2']);
      return;
    }
    this.isVisibleExtra = !this.isVisibleExtra;

  }

  caculateInforPayment() {
    combineLatest([
      this.createOrderStore.totalPrice$,
      this.createOrderStore.totalQuantity$,
      this.createOrderStore.totalCk$
    ])
      .pipe(
        //tự hủy subcriber trc khi component bị hủy và sau khi di chuỷen sang trang mới
        untilDestroyed(this)
      )
      .subscribe(([price, quantity, totalCk]) => {
        this.totalQuantity = quantity.toString();
        this.totalPrice = Math.ceil(price);
        this.totalCk = totalCk;
      });

  }

  handleReloadInvoice($event: any) {
    this.orderStore.getDetailOrder($event?.shop_id)
    this.createOrderStore.updateDetailInvoice();
  }

  handleBack() {
    this.createOrderStore.selectCustomerToTabInMobile({})
    this.router.navigate(['/sale/create']);
  }

  // caculateTotalPrice() {
  //     combineLatest([
  //     this.createOrderStore.totalPrice$,
  //     this.createOrderStore.totalQuantity$,
  //     this.createOrderStore.totalTaxt$,
  //     this.keygaimStore.ttu$,
  //     this.keygaimStore.tsHd$,
  //     this.createOrderStore.totalSalePrice$,
  //     this.createOrderStore.totalCk$
  //   ])
  //     .pipe(
  //       //tự hủy subcriber trc khi component bị hủy và sau khi di chuỷen sang trang mới
  //       takeUntilDestroyed(this.destroyRef)
  //     )
  //     .subscribe(([price, quantity, totalTax, tt, tshd, totalSalePrice, totalCk]) => {
  //       this.totalPrice = Math.ceil(price);
  //       this.thueSuatAmount = totalTax;

  //       this.tsPercent = this.saleTaxDefault?.value;

  //       this.totalSalePrice = (tt == "88" ? 0 : totalSalePrice);
  //       this.totalCk = totalCk;

  //       if ((tt == "133" || tt == "200") && tshd?.TSHD == "1") {
  //         this.moneyTax = this.thueSuatAmount;
  //       } else {
  //         this.moneyTax = this.caculatePaid(this.totalPrice - this.totalSalePrice, this.tsPercent);
  //       }

  //       const rawPrice = this.caculateMoneyCombineTaxAndSale(this.totalPrice, this.moneyTax, this.totalSalePrice) + (tt == "88" ? - this.taxSaleAmount : 0)
  //       this.viewTotalPrice = isNaN(rawPrice) ? 0 : rawPrice;
  //       this.createOrderStore.updateCartField({ key: 'TONGTIEN', value: this.viewTotalPrice });
  //     });
  // }

  handleSave() {
    const compRef = this.view.createComponent(RegularPaymentComponentComponent);
    compRef.instance.handleSave(true);
  }

  onClose() {
    //get shopId in the cart then call the api delete the order
    const shopId = this.currentCart?.shop_id;

    if (this.noteOrder == '' || this.noteOrder == undefined) {
      this.errorMesage = "Bạn chưa nhập ghi chú!"
      return;
    }
    this.errorMesage = '';
    if (shopId) {
      const req: ChangeStatusOrder = {
        req: {
          OrderId: shopId,
          GHI_CHU: this.noteOrder
        },
        onSuccess: (errorMessage: any) => {
          this.messageService.add({
            severity: errorMessage[0].severity,
            summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
            detail: errorMessage[0].detail,
            life: notiTime
          });
          this.confirmModal.closeModal();
          this.createOrderStore.closeTab(this.currentCart);
          this.cdr.detectChanges();
          this.createOrderStore.isOverflowView();
        },
        onError: (message: string) => {

        }
      }
      this.orderStore.changeStatusOrder(req);
    } else {
      this.confirmModal.closeModal();
      this.createOrderStore.closeTab(this.currentCart);
      this.cdr.detectChanges();
      this.createOrderStore.isOverflowView();
    }

  }


  changeNoteInvoice($event: any) {
    this.noteOrder = $event;
    if (this.noteOrder != '') {
      this.errorMesage = '';
    }
  }

  toHome() {
    this.router.navigate(['/dashboard']);
  }

  changeUser() {
    this.router.navigate(['/sale/create/search-customer/']);
  }

  onHideExtra($event: any) {
    this.isVisibleExtra = false;
  }


  // @HostListener('window:popstate', ['$event'])
  // onPopState(event: any) {
  //   event.preventDefault();
  //   this.toHome()
  //   console.log('1234');

  // }

  async addTab() {
    // var isKhachLe = await firstValueFrom(this.keygaimStore.khachLeInfo$);

    // if (isKhachLe.KHACH_LE != null && isKhachLe.KHACH_LE != undefined && isKhachLe.KHACH_LE != '') {
    //   this.customerStore.setCurrentCustomer({ key: 'currentCustomerId', value: undefined });

    //   this.customerStore.getDetailCustomer(isKhachLe?.KHACH_LE);

    //   this.createOrderStore.addTab();
    //   this.cdr.detectChanges();
    //   this.createOrderStore.isOverflowView();
    //   this.moveRight();

    // } else {
    var totalCarts = await firstValueFrom(this.createOrderStore.cartsList$);
    if (totalCarts.length > maxOrder) {
      this.toastr.error("Số lượng đơn hàng vượt quá giới hạn")
      return;
    }
    this.createOrderStore.addTab();
    // this.cdr.detectChanges();
    // this.createOrderStore.isOverflowView();
    // }
  }
}
