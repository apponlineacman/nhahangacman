import { AfterViewInit, ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { TabMenuModule } from 'primeng/tabmenu';
import { CardTabPaneComponent } from "../card-tab-pane/card-tab-pane.component";
import { AsyncPipe, NgClass, NgFor, NgIf, NgStyle } from '@angular/common';
import { firstValueFrom, Observable } from 'rxjs';
import { CreateOrderStore } from '../../../../../core/stores/create-order.store';
import { CusStorageManager } from '../../../../../core/services/storage.service';
import { getKeyStorage, notiTime } from '@shared/utils/utils';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { ChangeStatusOrder, OrderStore } from 'app/core/stores/sale.store';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { MessageService } from 'primeng/api';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { ProductStore } from 'app/core/stores/product.store';

declare var $: any;

@UntilDestroy()
@Component({
  selector: 'app-card-tabs-component',
  imports: [TabMenuModule, CardTabPaneComponent, NgFor, NgIf, AsyncPipe, NgClass, NgStyle, AmInputComponent, ConfirmModalComponent],
  templateUrl: './card-tabs-component.component.html',
  styleUrl: './card-tabs-component.component.css'
})
export class CardTabsComponentComponent implements OnInit, AfterViewInit {
  @ViewChild('confirmModal') confirmModal!: ConfirmModalComponent;
  @ViewChild('confirmMd') confirmMd!: ConfirmModalComponent;
  dataVm$: Observable<any>;
  dataVmSearchOrder$: Observable<any>;
  selectedTab!: string;
  isOverflowTabs: boolean = false;
  currentCart: any;
  noteOrder: any;
  errorMesage: any = '';
  content: string = "Thông tin hóa đơn này sẽ không được lưu lại bạn có chắc muốn đóng không?";
  comingCart: any;
  constructor(
    private createOrderStore: CreateOrderStore,
    private cdr: ChangeDetectorRef,
    private messageService: MessageService,
    private orderStore: OrderStore,
    private productStore: ProductStore,
    private keyGaimStore: KeygaimStore
  ) {
    this.dataVm$ = this.createOrderStore.dataCreateOrderVm$;
    this.dataVmSearchOrder$ = this.createOrderStore.dataSearchVm$;
    this.createOrderStore.getCurrentCart$.pipe(untilDestroyed(this)).subscribe(item => {

      if (item != null) {
        this.selectedTab = item.uuId;

      }
    })

    this.createOrderStore.getIsOverflowTab$.pipe(untilDestroyed(this)).subscribe(item => {
      if (item != null) {
        this.isOverflowTabs = item;
      }
    })

  }

  ngAfterViewInit(): void {
    // setTimeout() defers the change until after the current change detection cycle.
    //  This avoids modifying the values during Angular's checks.
    // detectChanges() is called once after the value change.
    setTimeout(() => {
      this.createOrderStore.isOverflowView(); // Call method to check overflow
    }, 0);

    setTimeout(() => {
      this.scrollToActive();
    }, 500)
  }

  scrollToActive() {
    const content = document.querySelector('.nav-inner') as HTMLElement;
    const activeItem = document.querySelector('.active') as HTMLElement;

    if (content && activeItem) {
      const offset = activeItem.offsetLeft - content.clientWidth / 2 + activeItem.clientWidth / 2;

      content.scrollTo({
        left: offset,
        behavior: 'smooth'
      });
    }
  }

  async selectTab(cart: any) {
    // var isMtt = await firstValueFrom(this.keyGaimStore.tonKho$);
    // if (isMtt?.isTonKho == '1') {
    //   this.productStore.setFieldStore({ key: 'isSaveTemp', data: false });
    //   this.productStore.setFieldStore({ key: 'isSaveTemp', data: true });
    // }
    this.createOrderStore.selectTab(cart);
    this.selectedTab = cart.uuId;
    this.createOrderStore.resetSearchFieldProduct({ type: 'product', isRemoveKeyWord: true });
  }

  close(cart: any, event: Event) {
    event.stopPropagation();
    //before closing the tab, we need to check if the current tab has data 
    if (cart?.customer?.ID != null && cart?.items?.length > 0) {
      //showw a confirmation dialog
      this.currentCart = cart;
      this.content = `Thông tin hóa đơn <span class='text-red-500 text-md font-bold'> ${cart?.code}</span> sẽ không được lưu lại bạn có chắc muốn đóng không?`;
      this.confirmModal.open();
      return;
    }

    //if click oke then send a request to the server to delete the order
    //then close the tab on the client side
    this.createOrderStore.closeTab(cart);
    this.cdr.detectChanges();
    this.createOrderStore.isOverflowView();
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

  async ngOnInit() {
    var saleActive = getKeyStorage()?.sale_ActiveId;
    const currentActiveId = CusStorageManager.getFromLocalStorage(`${saleActive}`) ? JSON.parse(CusStorageManager.getFromLocalStorage(`${saleActive}`)!) : '';
    this.selectedTab = currentActiveId;
  }

  moveRight() {
    const content = document.querySelector('.nav-inner') as HTMLElement;
    content.scrollTo({
      left: content.scrollLeft + 200,
      behavior: 'smooth'
    });
  }

  moveLeft() {
    const content = document.querySelector('.nav-inner') as HTMLElement;
    content.scrollTo({
      left: content.scrollLeft - 200,
      behavior: 'smooth'
    });
  }

  handleReloadInvoice($event: any) {
    //call api get detail the order
    //check if shopid is current active
    if (this.selectedTab != $event?.shop_id) {
      return '';
    }

    this.orderStore.getDetailOrder($event?.shop_id)
    //then call update the storage
    this.createOrderStore.updateDetailInvoice();
    return '';
  }

  trackById(index: number, cart: any): number {
    return cart.uuId; // Trả về id duy nhất của sản phẩm
  }

  changeNoteInvoice($event: any) {
    this.noteOrder = $event;
    if (this.noteOrder != '') {
      this.errorMesage = '';
    }
  }

  showPopup(cart: any) {
    this.confirmMd.open();
    this.comingCart = cart;
    return;
  }

  async onSubmit() {
    var currentCart = await firstValueFrom(this.createOrderStore.getCurrentCart$);
    this.createOrderStore.closeTab(currentCart);
    this.createOrderStore.setIsErrorIntrust(false);
    this.confirmMd.closeModal();
    this.selectTab(this.comingCart);
  }

  get dynamicStyles() {
    return {
      'padding-left': !this.isOverflowTabs ? '10px' : '',
      'padding-right': !this.isOverflowTabs ? '10px' : ''
    };
  }
}
