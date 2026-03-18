import { NgIf } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AmButtonComponent } from '@shared/components/button/am-button/am-button.component';
import { AmDialogComponent } from '@hello_nam/ui-sdk';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { CustomerStore } from 'app/core/stores/customer.store';
import { ExtrainfoCustomerComponent } from 'app/features/sales/sale/components/extrainfo-customer/extrainfo-customer.component';
import { ModalCustomerComponent } from 'app/features/sales/sale/components/modal-customer/modal-customer.component';

@Component({
  selector: 'app-customer-popup-mobile',
  imports: [AmDialogComponent, AmButtonComponent, ModalCustomerComponent,ExtrainfoCustomerComponent,NgIf],
  templateUrl: './customer-popup-mobile.component.html',
  styleUrl: './customer-popup-mobile.component.css'
})
export class CustomerPopupMobileComponent {
  @Input() isVisible: boolean = false;
  @Input() item: any;
  @Input() extraCustomer: any;
  @Input() headerTitle: string = "Thông tin";
  @Input() uiScreenId :string = ''
  @Output() onClose = new EventEmitter<void>();
  headerTitleDialog: string = '';
  isVisibleCustomer: boolean = false;
  isVisibleExtra:boolean = false;
  headerTitleDialogExtra:string = "Sửa thông tin khách hàng trên hóa đơn";


  dialogStyle = {
    width: '50rem'
  }
  constructor(private createOrderStore: CreateOrderStore, private customerStore: CustomerStore,private router:Router,private activeRoute: ActivatedRoute) {

  }

  onHideCustomerModal($event: any) {
    this.isVisibleCustomer = false;
  }

  onHide(event: any) {
    this.onClose.emit(event);
  }

  removeCustomer() {
    this.createOrderStore.selectCustomerToTabInMobile({})
    this.createOrderStore.removeCustomer();
    this.createOrderStore.getCurrentCart();
    this.onClose.emit();
  }


  showInfo() {
    // this.currentCustomer = customer;
    this.isVisibleCustomer = !this.isVisibleCustomer;
    this.headerTitleDialog = this.item?.TEN_VT;
    this.customerStore.setCurrentCustomer({ key: 'item', value: this.item });
  }

  editInfor() {
    this.isVisibleExtra = !this.isVisibleExtra;
  }

  changeUser() {
    this.router.navigate(['/sale/create/search-customer', this.uiScreenId.toString()]);
  }

  onHideExtra($event:any) {
    this.isVisibleExtra = false;
  }

}
