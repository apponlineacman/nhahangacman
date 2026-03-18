import { NgIf, NgClass } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AuthService } from 'app/core/services/api/auth.service';
import { CustomerStore } from 'app/core/stores/customer.store';

@Component({
  selector: 'app-customer-card-mobile',
  imports: [NgClass,NgIf],
  templateUrl: './customer-card-mobile.component.html',
  styleUrl: './customer-card-mobile.component.css'
})
export class CustomerCardMobileComponent {
  @Input() customerName: any;
  @Input() customerCode: any;
  @Input() customerMst: any;
  @Input() customerAddress: any;
  @Input() customerImage: any;
  @Input() customerTel: any;
  @Input() customerCccd: any;
  @Input() customer: any;
  @Input() isCheck: boolean = false;
  @Output() onClick: EventEmitter<any> = new EventEmitter<any>();
  @Output() emitEditModal: EventEmitter<any> = new EventEmitter<any>();
  headerTitleDialog: string = "Sửa thông tin khách hàng"

  fns: any = {
    isCreate: true,
    isDetail: true,
    isDelete: true,
    isUpdate: true,
    isUpdateCreateOrder: true,
  }

  routes = {
    isCreate: '/customer/create/order',
    isUpdateCreateOrder: '/customer/update/order'
  };

  constructor(private customerStore: CustomerStore, private authService: AuthService) {
    this.fns = this.authService.checkPermissions(this.routes);

  }

  handleClick() {
    this.onClick.emit();
  }

  showInfo() {
    this.headerTitleDialog = "Sửa thông tin khách hàng";
    this.customerStore.setCurrentCustomer({ key: 'item', value: this.customer });
    var req = {
      headerTitle: "Sửa thông tin khách hàng",
      isShow: true
    }
    this.emitEditModal.emit(req)
  }
}
