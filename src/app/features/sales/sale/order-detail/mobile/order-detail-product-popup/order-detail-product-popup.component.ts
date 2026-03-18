import { AsyncPipe, Location, NgIf } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AmDialogComponent } from '@hello_nam/ui-sdk';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { AmSelectComponent } from '@hello_nam/ui-sdk';
import { AmTextareaComponent } from '@hello_nam/ui-sdk';
import { FormatCurrencyPipe } from 'app/core/pipes/format-currency.pipe';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { InputNumberModule } from 'primeng/inputnumber';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-order-detail-product-popup',
  imports: [AmDialogComponent, AmSelectComponent, InputNumberModule, AmInputComponent, FormsModule, ReactiveFormsModule, NgIf, AsyncPipe, FormatCurrencyPipe, AmTextareaComponent],
  templateUrl: './order-detail-product-popup.component.html',
  styleUrl: './order-detail-product-popup.component.css'
})
export class OrderDetailProductPopupComponent {
  @Output() onClose = new EventEmitter<void>();
  @Input('item') item: any;
  featureList: any = [
    { id: 1, name: 'HH, dịch vụ', value: 1 },
    { id: 2, name: 'Khuyến mãi', value: 2 },
    { id: 3, name: 'Chiết khấu', value: 3 },
    { id: 4, name: 'Ghi chú', value: 4 },
  ];
  selectedDropDown: any = this.featureList[0];
  dataVm$: Observable<any>;
  dataKeyGaimVm$: Observable<any>;
  saleRate: any = 0;
  salePrice: any = 0;
  thueSuatDn: any = [
    { id: 1, name: '0%', value: '0%' },
    { id: 2, name: '5%', value: '5%' },
    { id: 3, name: '8%', value: '8%' },
    { id: 4, name: '10%', value: '10%' },
    { id: 5, name: 'KCT', value: 'KCT' },
    { id: 5, name: 'KKKNT', value: 'KKKNT' },
  ]
  headerTitle: any = "Chi tiết sản phẩm";
  dialogStyle = {

  };
  @Input('isVisible') isVisible!: any;


  constructor(private keygaimStore: KeygaimStore, private router: Router, private createOrderStore: CreateOrderStore, private location: Location, private activeRoute: ActivatedRoute) {
    this.dataVm$ = this.createOrderStore.dataCreateOrderVm$;
    this.dataKeyGaimVm$ = this.keygaimStore.dataKeygaimVm$;

    const navigation = this.router.getCurrentNavigation();
    this.item = navigation?.extras?.state?.['item'] || null;
    if (this.item == null) {
      this.handleBack();
    }

  }

  ngOnInit() {
    this.selectedDropDown = { ...this.getSelectedTinhChat(this.item) };
    this.keygaimStore.getConfigPhienBan("PHIENBAN");
    this.keygaimStore.getConfigThueSuatTkDthu("THUE_SUAT");
    this.keygaimStore.getConfigTonKho("SHOP_TONKHO");
    this.selectedDropDown = { ...this.getSelectedTinhChat(this.item) };
    this.saleRate = this.item?.TILE_GGIA ?? 0;
    this.salePrice = this.item?.TIEN_GGIASP ?? 0
    
  }



  getTotalPrice(item: any): number {
    if (item?.TINH_CHAT == 3) {
      return item.THANH_TIEN;
    }
    return item.DON_GIA * item.quantity;
  }




  getSelectedTinhChat(item: any) {
    if (item == undefined) {
      return;
    }

    const data = this.featureList.find((data1: any) => {
      return data1.value == item.TINH_CHAT;
    });

    return data;
  }

  //get
  handleBack() {
    // this.location.back();
    this.onClose.emit();
  }
  onImageError(event: any) {
    event.target.src = '/assets/images/mobile/product/1.png';
  }

  @HostListener('window:load', ['$event'])
  onLoad(event: Event) {
    // console.log('Window loaded!', event);
    this.handleBack();

  }

  onHide($event: any) {
    this.onClose.emit();
  }
}
