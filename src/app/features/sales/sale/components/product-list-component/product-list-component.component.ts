import { AsyncPipe, NgIf } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { InputIconModule } from 'primeng/inputicon';
import { Observable } from 'rxjs';
import { CustomerSearchComponentComponent } from '../customer-search-component/customer-search-component.component';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
// import { KsSwiperContainerComponent } from "../ks-swiper-container/ks-swiper-container.component";
import { SwiperStore } from 'app/core/stores/swiper.store';
import { DrawerModule } from 'primeng/drawer';
import { RegularPaymentComponentComponent } from '../regular-payment-component/regular-payment-component.component';
interface CartItem {
  id: number;
  name: string;
  note?: string;
  price: number;
}
@Component({
  selector: 'app-product-list-component',
  imports: [
    AmInputComponent,
    NgIf,
    AsyncPipe,
    InputIconModule,
    CustomerSearchComponentComponent,
    AmButtonComponent,
    // KsSwiperContainerComponent,
    DrawerModule,
    RegularPaymentComponentComponent

  ],
  templateUrl: './product-list-component.component.html',
  styleUrl: './product-list-component.component.css',
  schemas: [CUSTOM_ELEMENTS_SCHEMA], // Allow swiper-container and swiper-slide
})
export class ProductListComponentComponent implements OnInit {
  dataVm$: Observable<any>;
  swiperVm$: Observable<any>;
  isVisible: boolean = false;
  isVisibleCheckout: boolean = false;

  currentDateTime: string = '';

  currentCartItemsSubject: any = [
    { id: 1, name: 'Item 1', note: 'Note 1', price: 10 },
    { id: 2, name: 'Item 2', note: 'Note 2', price: 20 },
    { id: 3, name: 'Item 3', note: 'Note 3', price: 30 },
  ];

  constructor(private createOrderStore: CreateOrderStore, private swiper: SwiperStore) {
    this.dataVm$ = this.createOrderStore.dataSearchVm$;
    this.swiperVm$ = this.swiper.dataSwiperVm$;
  }

  ngOnInit(): void {
    this.loadCurrentDateTime();
  }


  onChangeSearch(keyword: any) {
    if (keyword == '' || keyword == null || keyword == undefined) {
      this.createOrderStore.resetSearchFieldProduct({ type: 'customer', isRemoveKeyWord: true });
    }
    // this.searchSubject.next(keyword);
  }

  loadCurrentDateTime() {
    const now = new Date();

    const formattedDateTime = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')
      }/${now.getFullYear()} : ${now.getHours().toString().padStart(2, '0')
      }:${now.getMinutes().toString().padStart(2, '0')}`;

    this.currentDateTime = formattedDateTime;
  }



  handleFilter() {
    this.isVisible = !this.isVisible;
  }

  onChangeSearchByCategory($event: any) {

  }

  handleShowModal() {
    this.isVisibleCheckout = !this.isVisibleCheckout;
  }

  onCheckoutSuccess() {
    this.isVisibleCheckout = false;
  }
}
