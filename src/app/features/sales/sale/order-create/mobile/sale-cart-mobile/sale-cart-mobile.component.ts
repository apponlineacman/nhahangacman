import { AsyncPipe, Location, NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { notiTime } from '@shared/utils/utils';
import { FormatCurrencyPipe } from 'app/core/pipes/format-currency.pipe';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { ChangeStatusOrder, OrderStore } from 'app/core/stores/sale.store';
import { MessageService } from 'primeng/api';
import { combineLatest, filter, Observable } from 'rxjs';

@UntilDestroy()
@Component({
  selector: 'app-sale-cart-mobile',
  imports: [NgIf, AsyncPipe, NgFor, FormatCurrencyPipe, ConfirmModalComponent, AmInputComponent],
  templateUrl: './sale-cart-mobile.component.html',
  styleUrl: './sale-cart-mobile.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush

})
export class SaleCartMobileComponent implements OnInit {
  dataVm$: Observable<any>;
  @ViewChild('confirmModal') confirmModal!: ConfirmModalComponent;
  currentCart: any;
  content: any;
  totalQuantity: any;
  totalPrice: any;
  totalCk: any;
  errorMesage: any = '';
  noteOrder: any;



  constructor(private messageService: MessageService, private router: Router, private createOrderStore: CreateOrderStore, private location: Location, private cdr: ChangeDetectorRef, private orderStore: OrderStore) {
    this.dataVm$ = this.createOrderStore.dataCreateOrderVm$;
    this.errorMesage = ''
  }

  ngOnInit(): void {
    this.createOrderStore.getCurrentCart();
    this.reloadTempOrder();

    this.router.events
      .pipe(filter(event => event instanceof NavigationStart), untilDestroyed(this))
      .subscribe(event => {

        if (event.navigationTrigger === 'popstate') {
          // Đây là BACK thật từ mobile

          this.router.navigate(['/sale/create/saleing']); // trang bạn muốn
        }

      });
  }

  handleBack() {
    this.location.back();
  }

  trackById(index: number, cart: any): number {
    return cart.uuId; // Trả về id duy nhất của sản phẩm
  }

  selectTab(cart: any) {
    this.createOrderStore.selectTab(cart);
    this.createOrderStore.resetSearchFieldProduct({ type: 'product', isRemoveKeyWord: true });

    this.router.navigate(['/sale/create/saleing']);
  }

  getProductNameChain(items: any) {
    let result = "";
    for (let i = 0; i < items?.length; i++) {
      let item = items[i];
      result += item.TEN_VT;
      if (i != items.length - 1) {
        result += ", ";
      }
    }
    return result;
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

  // @HostListener('window:popstate', ['$event'])
  // onPopState(event: any) {
  //   this.router.navigate(['/sale/create/saleing']);
  // }

  reloadTempOrder() {
    this.createOrderStore.getTempOrder();
  }

  close(cart: any, event: Event) {
    event.stopPropagation();
    //before closing the tab, we need to check if the current tab has data 
    if (cart?.customer?.ID != null && cart?.items?.length > 0) {
      //showw a confirmation dialog
      this.currentCart = cart;
      this.content = `Bạn nhập lý do hủy hóa đơn <span class='text-red-500 text-md font-bold'> ${cart?.code}</span>.`;
      this.confirmModal.open();
      return;
    }

    //if click oke then send a request to the server to delete the order
    //then close the tab on the client side
    this.createOrderStore.closeTab(cart);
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

  caculateTotalAmount(items: any) {    
    var totalCk = 0;
    function calculateSumTotal(items: any): number {
      if (!Array.isArray(items)) return 0;

      return items.reduce((sum, item) => {
        if (!item) return sum;

        const { tinhChat, THANH_TIEN } = item;

        if ([2, 4, 6].includes(tinhChat)) {
          return sum; // bỏ qua
        }

        if (tinhChat === 3) {
          totalCk += THANH_TIEN;
          return sum - THANH_TIEN;
        }

        return sum + THANH_TIEN;
      }, 0);

    }

    var totalPrice = calculateSumTotal(items);
    return totalPrice + totalCk;
  }

  changeNoteInvoice($event: any) {
    this.noteOrder = $event;
    if (this.noteOrder != '') {
      this.errorMesage = '';
    }
  }
}
