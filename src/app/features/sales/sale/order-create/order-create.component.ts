import { AfterViewInit, ChangeDetectorRef, Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { ProductSearchComponentComponent } from "../components/product-search-component/product-search-component.component";
import { ButtonModule } from 'primeng/button';
import { TextareaModule } from 'primeng/textarea';

import { ProductsCartComponentComponent } from "../components/products-cart-component/products-cart-component.component";
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { RadioButtonModule } from 'primeng/radiobutton';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { CalendarModule } from 'primeng/calendar';
import { InforOrderComponent } from "../components/infor-order/infor-order.component";
import { CreateOrderStore } from '../../../../core/stores/create-order.store';
import { CardTabsComponentComponent } from '../components/card-tabs-component/card-tabs-component.component';
import { AsyncPipe, CurrencyPipe, Location, NgClass, NgFor, NgIf } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { CusStorageManager } from 'app/core/services/storage.service';
import { firstValueFrom, Observable, take } from 'rxjs';
import { InforPaymentUtil } from '../components/infor-payment-utils';
import { AuthStore } from 'app/core/stores/auth.store';
import { getMst, maxOrder } from '@shared/utils/utils';
import { TooltipModule } from 'primeng/tooltip';
import { OverlayPanel, OverlayPanelModule } from 'primeng/overlaypanel';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { SearchBillRequest } from 'app/core/models/request/bill/search-bill-request';
import { billTypes } from 'app/core/constant/constant';
import { BillService } from 'app/core/services/api/bill.service';
import { AuthService } from 'app/core/services/api/auth.service';
import { SetDefaultBillRequest } from 'app/core/models/request/bill/create-bill-request';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { CustomerStore } from 'app/core/stores/customer.store';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { MobileStorage } from 'app/core/services/storage/mobile.service';

@UntilDestroy()
@Component({
  selector: 'app-order-create',
  imports: [
    ProductSearchComponentComponent,
    CardTabsComponentComponent,
    ButtonModule,
    ProductsCartComponentComponent,
    InputTextModule,
    IconFieldModule,
    InputIconModule,
    RadioButtonModule,
    ReactiveFormsModule,
    FormsModule,
    DialogModule,
    CalendarModule,
    InforOrderComponent,
    TextareaModule,
    NgIf,
    AmButtonComponent,
    AmInputComponent,
    NgClass,
    CurrencyPipe,
    ButtonModule,
    TooltipModule,
    OverlayPanelModule,
    ConfirmModalComponent,
    NgFor,
    AsyncPipe,
    RouterOutlet
  ],
  templateUrl: './order-create.component.html',
  styleUrl: './order-create.component.css',
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class OrderCreateComponent extends InforPaymentUtil implements OnInit, AfterViewInit {
  @ViewChild("op") op!: OverlayPanel;
  billsByUserId: any = [];
  isOverflowTabs: boolean = false;
  isDropdown: boolean = false;
  @ViewChild("confirmModal") confirmModal!: ConfirmModalComponent;
  idClicked: string = "";
  noteHd: string = '';
  @ViewChild('dropdownContainer') dropdownContainer!: ElementRef;
  saleMode: any = [
    { id: 0, name: 'Bán nhanh', icon: 'pi pi-bolt' },
    // { id: 1, name: 'Bán thường', icon: 'pi pi-clock' },
    // {id: 2, name:'Giao hàng', icon: 'pi pi-clock'},
  ]
  currentScreenMode: any = 0;
  totalPrice: number = 0;
  dataKeyGaimVm$: Observable<any>;
  isMobile: boolean = false;
  dataVm$: Observable<any>;
  type: any;
  fns: any = {
    isSeePdfHddt: true,
    isPrintBill: true,
  }

  routes = {
    isSeePdfHddt: '/sale/printpdf',
    isPrintBill: '/bill/print',
  };

  constructor(
    private createOrderStore: CreateOrderStore,
    private keygaimStore: KeygaimStore,
    private cdr: ChangeDetectorRef,
    private authStore: AuthStore,
    private billService: BillService,
    private toastr: ToastrService,
    private location: Location,
    private authService: AuthService,
    private customerStore: CustomerStore,
        protected mobileStorage: MobileStorage,
    
  ) {
    super();
    this.authStore.setTimeout("sale-create");

    this.dataKeyGaimVm$ = this.keygaimStore.dataKeygaimVm$;
    this.fns = this.authService.checkPermissions(this.routes);
    this.dataVm$ = this.createOrderStore.dataSearchVm$;
    this.createOrderStore.getTempOrder();
    this.createOrderStore.getCurrentCart();
    this.createOrderStore.setIsErrorIntrust(false);
  }

  async ngOnInit() {

    this.checkScreenSize();
    this.loadTemplate();
    this.authStore.mst$.pipe(take(1), untilDestroyed(this)).subscribe(item => {
      var mst = getMst();
      if (mst != item) {
        this.createOrderStore.initialData();
        this.createOrderStore.getCartsList();
        this.createOrderStore.getCurrentCart();
        this.authStore.setMst(mst);
      }
    })

    // this.noteHd = this.createOrderStore.getNoteHd();
    this.createOrderStore.getCurrentCart$.pipe(untilDestroyed(this)).subscribe(item => {
      this.noteHd = item?.note;
    })

    this.createOrderStore.getDoneOrder$.pipe(untilDestroyed(this)).subscribe(item => {
      if (item == true) {
        this.noteHd = '';
      }
    })

    this.getScreenMode();
    this.caculateTotalPayment();

    this.keygaimStore.getConfigMauKyHieu("MAUKIHIEU_HOADON");
    this.keygaimStore.getConfigMtt("SUDUNG_MAYTT");
    this.keygaimStore.getConfigPhienBan("PHIENBAN");
    this.keygaimStore.getConfigThueSuatTkDthu("THUE_SUAT");
    this.keygaimStore.getConfigDefaultKhachLe("KHACHLE_MACDINH");
    await this.mobileStorage.remove("cod");
   CusStorageManager.removeFromLocalStorage("cod");


    // var isSetupMauKyHieu = await firstValueFrom(this.keygaimStore.mauKiHieu$);

    // if (isSetupMauKyHieu?.SHOP_MAUSO == "" || isSetupMauKyHieu?.SHOP_MAUSO == undefined || isSetupMauKyHieu?.SHOP_MAUSO == null) {
    //   this.toastr.error("Bạn chưa thiết lập mẫu ký hiệu hóa đơn!");
    //   return;
    // }

  }


  handleShowModal() {
    this.confirmModal.open();
    this.type = "ADD"
  }

  async handleAddOrder() {
    var totalCarts = await firstValueFrom(this.createOrderStore.cartsList$);
    if (totalCarts.length > maxOrder) {
      this.toastr.error("Số lượng đơn hàng vượt quá giới hạn")
      return;
    }
    var isKhachLe = await firstValueFrom(this.keygaimStore.khachLeInfo$);

    if (isKhachLe.KHACH_LE != null && isKhachLe.KHACH_LE != undefined && isKhachLe.KHACH_LE != '') {
      this.customerStore.setCurrentCustomer({ key: 'currentCustomerId', value: undefined });

      this.customerStore.getDetailCustomer(isKhachLe?.KHACH_LE);

      this.createOrderStore.addTab();
      this.cdr.detectChanges();
      this.createOrderStore.isOverflowView();
      this.moveRight();

    } else {

      this.createOrderStore.addTab();
      // Trigger change detection to ensure the DOM updates
      this.cdr.detectChanges();
      this.createOrderStore.isOverflowView();
      this.moveRight();
    }
  }

  moveRight() {
    const content = document.querySelector('.nav-inner') as HTMLElement;
    if (content) {
      content.scrollLeft = content.scrollWidth - content.clientWidth;
    }
  }

  ngAfterViewInit(): void {
    this.setWidthForTabs();

    window.addEventListener('resize', this.setWidthForTabs);


    setTimeout(() => {
      this.createOrderStore.isOverflowView(); // Call method to check overflow
      this.moveRight();

    });

  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.setWidthForTabs);
  }

  setWidthForTabs() {
    const leftTab = $(".header-left");
    const searchButton = $(".col-left-control");
    const tabsList = $(".nav-inner");

    // Lấy chiều rộng tổng của khối trái
    const leftTabWidth = leftTab.outerWidth();

    // Lấy chiều rộng của nút search
    const searchButtonWidth = searchButton.outerWidth();

    // Tính phần còn lại cho tabs
    const tabsWidth = leftTabWidth! - searchButtonWidth! - 454;

    // Gán max-width cho .nav-inner
    tabsList.css("max-width", tabsWidth + "px");
  }

  handleDropdow() {
    this.isDropdown = !this.isDropdown;
  }

  setNote($event: any) {
    this.noteHd = $event;
    this.createOrderStore.updateCartField({ key: 'note', value: $event });
  }

  active(item: any) {
    this.currentScreenMode = item.id;
    CusStorageManager.saveToLocalStorage("saleScreenMode", item.id);
  }

  getScreenMode() {
    this.currentScreenMode = CusStorageManager.getFromLocalStorage("saleScreenMode") != "" ? JSON.parse(CusStorageManager.getFromLocalStorage("saleScreenMode")!) : "";
  }


  caculateTotalPayment() {
    this.createOrderStore.totalPrice$.pipe(untilDestroyed(this)).
      subscribe(item => {
        this.totalPrice = item;
      })
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    if (this.dropdownContainer && !this.dropdownContainer.nativeElement.contains(event.target)) {
      this.isDropdown = false;
    }
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.checkScreenSize();
    this.createOrderStore.isOverflowView();
  }


  loadTemplate() {
    //base on type = 1; Hóa đơn bán hàng ta call api

    //lấy form html css rồi append all style k-table and <br /> vào mẫu có sẵn dc guiwr ve tu server
    //ta se show len html
    const request: SearchBillRequest = {
      Keyword: '',
      PageNumber: 1,
      PageSize: 10,
      SortBy: '',
      SortDir: '',
      Status: '',
      type: billTypes[0],
      userId: parseInt(this.authService.getUserIdFromToken()!)
    }

    this.billService.getBillByUser(request).pipe(untilDestroyed(this)).subscribe({
      next: (response) => {
        this.billsByUserId = response.Data;
        for (let i = 0; i < response.Data.length; i++) {
          if (response.Data[i].IsDefault == true) {
            this.idClicked = response.Data[i].Id;
            return;
          }
        }
      },
      error: (err) => {
        // _this.notificationService.showToast("Lỗi", "Lưu thất bại", 'error');
      }
    });
  }

  setDefaultTemplate(billId: string) {
    this.idClicked = billId;
  }

  set() {
    if (this.idClicked != "" || this.idClicked != null) {
      var req: SetDefaultBillRequest = {
        BillId: this.idClicked,
        Type: billTypes[0]
      }

      this.billService.setTemplateBill(req).pipe(untilDestroyed(this)).subscribe({
        next: (response) => {
          this.op.hide();
          this.createOrderStore.setFieldStore({key: 'isSetTemplateDefault', data:true})
        },
        error: (err) => {
          // _this.notificationService.showToast("Lỗi", "Lưu thất bại", 'error');
        }
      });
    }

  }

  private checkScreenSize() {
    this.isMobile = window.innerWidth <= 920;
  }

  async handleBack() {
    this.confirmModal.open();
    this.type = "HOME"
  }

  handleBackNormal() {
    this.createOrderStore.setType({ type: 'product-all', isDropdown: false })
    this.createOrderStore.resetSearchFieldProduct({ type: 'product', isRemoveKeyWord: true });
    this.createOrderStore.setIsTonKhoCheckbox(false);
    this.confirmModal.closeModal();
    this.location.back();
  }

  async onSubmit() {
    if (this.type == "HOME") {
      this.handleBackNormal();
    } else if (this.type == 'ADD') {
      var currentCart = await firstValueFrom(this.createOrderStore.getCurrentCart$);
      this.createOrderStore.closeTab(currentCart);
      this.createOrderStore.setIsErrorIntrust(false);
      await this.handleAddOrder();
      this.confirmModal.closeModal();
    }
  }
}
