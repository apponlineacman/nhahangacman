import { Component, Input, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { DialogModule } from 'primeng/dialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { RadioButtonModule } from 'primeng/radiobutton';
import { debounceTime, distinctUntilChanged, Observable, Subject, Subscription } from 'rxjs';
import { AsyncPipe, NgIf } from '@angular/common';
import { InputNumberModule } from 'primeng/inputnumber';
import { CreateOrderStore } from '../../../../../core/stores/create-order.store';
import { SearchCustomerRequest } from '../../../../../core/models/request/sale/search-customer-request';
import { DatePickerModule } from 'primeng/datepicker';
import { ToastModule } from 'primeng/toast';
import { SignalRService } from 'app/core/services/features/bill/bill.service';
import { CusStorageManager } from 'app/core/services/storage.service';
import { ProductListComponentComponent } from "../product-list-component/product-list-component.component";
import { CustomerSearchComponentComponent } from '../customer-search-component/customer-search-component.component';
import { RegularPaymentComponentComponent } from '../regular-payment-component/regular-payment-component.component';
import { getKeyStorage } from '@shared/utils/utils';
import { ModalCustomerComponent } from '../modal-customer/modal-customer.component';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

@UntilDestroy()
@Component({
  selector: 'app-infor-order',
  imports: [
    ButtonModule,
    InputTextModule,
    IconFieldModule,
    InputIconModule,
    RadioButtonModule,
    ReactiveFormsModule,
    FormsModule,
    DialogModule,
    CalendarModule,
    NgIf,
    AsyncPipe,
    InputNumberModule,
    DatePickerModule,
    ToastModule,
    ModalCustomerComponent,
    ProductListComponentComponent,
    CustomerSearchComponentComponent,
    RegularPaymentComponentComponent,
],
  templateUrl: './infor-order.component.html',
  styleUrl: './infor-order.component.css',

})
export class InforOrderComponent implements OnInit {
  @Input() saleScreenMode = ""
  @Input() fns:any;
  currentDateTime: string = '';
  mauHd:string = ''
  kyHieuHd:string = ''
  selectedMethod: string = '4';
  methodPayment: Array<any> = [
    { id: 1, name: 'Tiền mặt', value: '4' },
    { id: 2, name: 'Chuyển khoản', value: '5' },
    // { id: 3, name: 'Thẻ', value: 'card' },
    // { id: 4, name: 'Ví', value: 'wallet' },
  ];
  searchSubject = new Subject<string>();
  subscription!: Subscription;
  dataVm$: Observable<any>;
  isVisible: boolean = false;
  currentCustomer: any;
  viewTotalPrice: any;
  headerTitleDialog: string = 'Thêm mới khách hàng';
  dataKeyGaimVm$: Observable<any>;

  constructor(
    private createOrderStore: CreateOrderStore,
    private signalRService: SignalRService,
    private keyGaimStore: KeygaimStore
  ) {
    this.dataVm$ = this.createOrderStore.dataSearchVm$;
    this.dataKeyGaimVm$ = this.keyGaimStore.dataKeygaimVm$;

  }

  ngOnInit(): void {
    this.loadCurrentDateTime();
    this.search();
    this.signalRService.startConnection();
    this.getMauKyHieu();
  }

  showDialog() {
    this.isVisible = !this.isVisible;
    this.currentCustomer = null;

  }

  loadCurrentDateTime() {
    const now = new Date();

    const formattedDate = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')
      }/${now.getFullYear()}`;

    this.currentDateTime = formattedDate;
  }


  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  onChangeSearch(keyword: any) {
    if (keyword == '' || keyword == null || keyword == undefined) {
      this.createOrderStore.resetSearchFieldProduct({ type: 'customer', isRemoveKeyWord: true });
    }
    this.searchSubject.next(keyword);
  }

  search() {
    this.subscription = this.searchSubject.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      untilDestroyed(this)
    ).subscribe(keyword => {
      const trimmedKeyword = keyword.trim();

      // Điều kiện tránh gọi API khi không cần thiết
      if (!trimmedKeyword || trimmedKeyword.length < 0) return;

      const request: SearchCustomerRequest = {
        Keyword: trimmedKeyword,
        PageNumber: 1,
        PageSize: 10,
        Status: "",
        SortBy: "",
        SortDir: "",
        typeCustomerId: ""
      };
      this.createOrderStore.searchCustomer(request);
    });
  }

  trackById(index: number, item: any): number {
    return item.id;
  }

  showPopUp() {
  }

  onHide(event: any) {
    this.isVisible = event;
  }

  selectCustomerToTab(item: any) {
    this.createOrderStore.selectCustomerToTab(item);
    this.createOrderStore.resetSearchFieldProduct({ type: 'customer', isRemoveKeyWord: true });
    this.createOrderStore.getCurrentCart();
  }

  removeCustomer() {
    this.createOrderStore.removeCustomer();
    this.createOrderStore.getCurrentCart();
  }

  showInfor(customer: any) {
    this.currentCustomer = customer;
    this.isVisible = !this.isVisible;
    this.headerTitleDialog = customer.TEN_VT;
  }

  getMauKyHieu() {
    var mau = getKeyStorage()?.mauHd;
    var kyHieu = getKeyStorage()?.kyHieuHd;
    const mauHd = CusStorageManager.getFromLocalStorage(`${mau}`);
    const kyHieuHd = CusStorageManager.getFromLocalStorage(`${kyHieu}`);
    this.mauHd = mauHd!=""?JSON.parse(mauHd!):""
    this.kyHieuHd =kyHieuHd!=""?JSON.parse(kyHieuHd!):"";
  }
}
