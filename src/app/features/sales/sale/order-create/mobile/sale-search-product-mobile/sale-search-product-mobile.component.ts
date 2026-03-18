import { AsyncPipe, NgIf } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild, ViewContainerRef } from '@angular/core';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { ProductCardMobileComponent } from '../components/product-card-mobile/product-card-mobile.component';
import { ActivatedRoute, NavigationStart, Router } from '@angular/router';
import { debounceTime, filter, firstValueFrom, Observable, Subject, Subscription } from 'rxjs';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { InfinityScrollDirective } from '@shared/directives/infinity-scroll.directive';
import { SearchProductRequest } from 'app/core/models/request/sale/search-product-request';
import { CustomerStore } from 'app/core/stores/customer.store';
import { AmCheckboxComponent } from '@hello_nam/ui-sdk';
import { TooltipModule } from 'primeng/tooltip';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { SharedModule } from '../sale-search-customer-mobile/scroll.module';
import { ToastrService } from 'ngx-toastr';
import { maxItemPerInvoice } from '@shared/utils/utils';
import { CusStorageManager } from 'app/core/services/storage.service';
import { RegularPaymentComponentComponent } from '../../../components/regular-payment-component/regular-payment-component.component';

@UntilDestroy()
@Component({
  selector: 'app-sale-search-product-mobile',
  imports: [AmInputComponent, ProductCardMobileComponent, AmCheckboxComponent, TooltipModule, NgIf, AsyncPipe, InfinityScrollDirective, SharedModule],
  templateUrl: './sale-search-product-mobile.component.html',
  styleUrl: './sale-search-product-mobile.component.css'
})
export class SaleSearchProductMobileComponent implements OnInit {
  isVisible: boolean = false;
  headerTitleDialog: string = "Thêm mới khách hàng";
  dataVm$: Observable<any>;
  dataKeyGaimVm$: Observable<any>;
  page: number = 1;
  pageSize: number = 12;
  pageSearch: number = 1;
  currentCustomer: any;
  searchSubject = new Subject<string>();
  subscription!: Subscription;
  @ViewChild('scrollContainer') scrollContainer?: ElementRef<any>;
  searchValue: string = '';
  isTonKho: any;
  tonKho: any;
  isItemManyPrice: any;
  itemSize = 60;


  constructor(private view: ViewContainerRef, private toastr: ToastrService, private keygaimStore: KeygaimStore, private router: Router, private route: ActivatedRoute, private createOrderStore: CreateOrderStore, private customerStore: CustomerStore) {
    this.dataVm$ = this.createOrderStore.dataSearchVm$;
    this.dataKeyGaimVm$ = this.keygaimStore.dataKeygaimVm$;

    this.pageSearch = 1;
    this.page = 1;
  }

  ngOnInit() {
    var isManyPrice = CusStorageManager.getFromLocalStorage("isManyPrice")
    if (isManyPrice != null) {
      this.isItemManyPrice = JSON.parse(isManyPrice);
    }
    this.autoSetCustomerToTab();
    this.createOrderStore.setProducts();
    this.createOrderStore.setProductsTonKho();
    this.keygaimStore.getConfigTonKho("SHOP_TONKHO");

    this.search();
    this.getAllData();

    this.createOrderStore.getDoneOrder$.pipe(untilDestroyed(this)).subscribe(item => {
      this.searchValue = "";
      this.createOrderStore.resetOrderCheck();
    })

    this.keygaimStore.tonKho$.pipe(untilDestroyed(this)).subscribe(item => {
      if (item?.isTonKho == '1') {
        this.isTonKho = '1';
        this.searchTonKho();
        this.getAllDataTonKho();
      }
    });

    this.router.events
      .pipe(filter(event => event instanceof NavigationStart), untilDestroyed(this))
      .subscribe(event => {

        if (event.navigationTrigger === 'popstate') {
          // Đây là BACK thật từ mobile

          this.router.navigate(['/sale/create/saleing']); // trang bạn muốn
        }

      });



  }

  async selectProductToTabQd(item: any, isTonKho: any) {
    var products = await firstValueFrom(this.createOrderStore.getProducts$);
    if (products?.length > maxItemPerInvoice) {
      this.toastr.error("Tối đa 500 sản phẩm trên 1 hóa đơn.");
      return;
    }
    if (this.isItemManyPrice) {
      this.createOrderStore.selectProductToTabQdManyPrice({ product: item, isTonKho: isTonKho });
    } else {
      this.createOrderStore.selectProductToTabQd({ product: item, isTonKho: isTonKho });
    }
    this.createOrderStore.resetSearchFieldProduct({ type: 'product', isRemoveKeyWord: false });
    this.createOrderStore.getCurrentCart();
    this.createOrderStore.setType({ type: 'product-all', isDropdown: false });
    if (isTonKho == true) {
      this.handleSave();
    }
    this.router.navigate(["/sale/create/saleing"])
  }

  showPopUp() {

  }
  search() {
    this.subscription = this.searchSubject.pipe(
      debounceTime(500),
      // distinctUntilChanged(),
      untilDestroyed(this)
    ).subscribe(keyword => {
      const trimmedKeyword = keyword.trim();
      if (trimmedKeyword == "") {
        this.createOrderStore.setProducts();
        this.page = 1;
        this.getAllData();
      }

      if (!trimmedKeyword || trimmedKeyword.length < 0) return;

      const request: SearchProductRequest = {
        Keyword: trimmedKeyword,
        PageNumber: 1,
        PageSize: this.pageSize,
        Status: "",
        SortBy: "",
        SortDir: "",
        categoryId: "",
        fromPrice: "",
        toPrice: "",
        FilterByType: "TEN_VT",
        Year: new Date().getFullYear(),
        IsGetQd: true

      };
      this.createOrderStore.searchProduct(request);
      this.pageSearch = 1;


      setTimeout(() => {
        if (this.scrollContainer) {
          this.scrollContainer.nativeElement.scrollTop = 0;
        }
      }, 0);

    });
  }

  handleBack() {
    this.route.paramMap.subscribe(params => {
      var id = params.get('id')!;
      if (id == '1') {
        this.router.navigate(['/sale/create/saleing']);
      } else if (id == '2') {
        this.router.navigate(['/sale/create']);
      }
    });

    this.createOrderStore.resetSearchFieldProduct({ type: 'product', isRemoveKeyWord: true });
    //xử lý xóa key word search đi
  }

  async selectProductToTab(item: any, isTonKho: any) {
    var products = await firstValueFrom(this.createOrderStore.getProducts$);
    if (products?.length > maxItemPerInvoice) {
      this.toastr.error("Tối đa 500 sản phẩm trên 1 hóa đơn.");
      return;
    }
    this.route.paramMap.pipe(untilDestroyed(this)).subscribe(params => {
      var id = params.get('id')!;
      if (id == '1') {

        if (this.isItemManyPrice) {
          this.createOrderStore.selectProductToTabManyPrice({ product: item, isTonKho: isTonKho });
        } else {
          this.createOrderStore.selectProductToTab({ product: item, isTonKho: isTonKho });
        }
        this.createOrderStore.resetSearchFieldProduct({ type: 'product', isRemoveKeyWord: false });
        this.createOrderStore.getCurrentCart();
        this.createOrderStore.setType({ type: 'product-all', isDropdown: false });
        if (isTonKho == true) {
          this.handleSave();
        }
        this.router.navigate(["/sale/create/saleing"])
      } else if (id == '2') {

        this.createOrderStore.addTab();
        this.selectCustomerToTab(this.currentCustomer);
        if (this.isItemManyPrice) {
          this.createOrderStore.selectProductToTabManyPrice({ product: item, isTonKho: isTonKho });
        } else {
          this.createOrderStore.selectProductToTab({ product: item, isTonKho: isTonKho });
        }
        this.createOrderStore.resetSearchFieldProduct({ type: 'product', isRemoveKeyWord: false });
        this.createOrderStore.getCurrentCart();
        this.createOrderStore.setType({ type: 'product-all', isDropdown: false });
        if (isTonKho == true) {
          this.handleSave();
        }
        this.router.navigate(['/sale/create/saleing']);
      }
    });
  }

  onChangeSearch(keyword: any) {
    if (keyword == '' || keyword == null || keyword == undefined) {
      this.createOrderStore.resetSearchField();
    }
    this.searchSubject.next(keyword);
    this.searchValue = keyword;
  }

  onSrcolldFn(isTonKho?: any) {
    this.page = this.page + 1;
    //kiêm tra xem is end record chưa
    if (isTonKho) {
      this.getAllDataTonKho();

    } else {

      this.getAllData();
    }
  }

  onSrcollSearchTonKho() {
    this.onSrcollSearch(true)
  }

  onSrcolldFnTonKho() {
    this.onSrcolldFn(true);
  }

  getAllData() {
    const request: SearchProductRequest = {
      Keyword: "",
      PageNumber: this.page,
      PageSize: this.pageSize,
      Status: "",
      SortBy: "",
      SortDir: "",
      categoryId: "",
      fromPrice: "",
      toPrice: "",
      FilterByType: "TEN_VT",
      Year: new Date().getFullYear(),
      IsGetQd: true
    };

    if (this.tonKho == "1") {

      this.createOrderStore.getAllProductsNoCache(request);
    } else {

      this.createOrderStore.getAllProducts(request);

    }
  }

  onSrcollSearch(isTonKho?: any) {
    this.pageSearch = this.pageSearch + 1;

    const request: SearchProductRequest = {
      Keyword: this.searchValue,
      PageNumber: this.pageSearch,
      PageSize: this.pageSize,
      Status: "",
      SortBy: "",
      SortDir: "",
      categoryId: "",
      fromPrice: "",
      toPrice: "",
      FilterByType: "TEN_VT",
      Year: new Date().getFullYear(),
      IsGetQd: true


    };
    if (isTonKho) {
      this.createOrderStore.searchProductTonKho(request);
    } else {
      this.createOrderStore.searchProduct(request);
    }
  }

  changeTonKho($event: any) {
    this.page = 1;
    this.pageSize = 10;
    this.createOrderStore.setIsTonKhoCheckbox($event);
  }


  trackById(index: number, item: any): number {
    return item.ID;
  }

  selectCustomerToTab(item: any) {
    this.createOrderStore.selectCustomerToTab(item);
    this.createOrderStore.resetSearchFieldProduct({ type: 'customer', isRemoveKeyWord: true });
    this.createOrderStore.getCurrentCart();
    this.createOrderStore.setType({ type: 'customer-all', isDropdown: false })
  }


  autoSetCustomerToTab() {
    this.createOrderStore.getCustomerInMobile$.pipe(untilDestroyed(this)).subscribe(item => {
      if (item?.ID != null && item != undefined && item != null && item != "") {
        this.customerStore.getDetailCustomer(item?.ID);

        this.customerStore.getCurrentCustomer$.pipe(untilDestroyed(this)).subscribe(customer => {
          this.currentCustomer = customer;
        })
      }
    })
  }

  getAllDataTonKho() {
    const request: SearchProductRequest = {
      Keyword: "",
      PageNumber: this.page,
      PageSize: this.pageSize,
      Status: "",
      SortBy: "",
      SortDir: "",
      categoryId: "",
      fromPrice: "",
      toPrice: "",
      FilterByType: "TEN_VT",
      Year: new Date().getFullYear(),
      IsGetQd: true


    };

    this.createOrderStore.getAllProductsTonKhoNoCache(request);
  }

  handleChange($event: any) {
    this.isItemManyPrice = $event;
    CusStorageManager.saveToLocalStorage("isManyPrice", $event);
  }

  handleSave() {
    const compRef = this.view.createComponent(RegularPaymentComponentComponent);
    compRef.instance.handleSave(false);
  }

  searchTonKho() {
    this.subscription = this.searchSubject.pipe(
      debounceTime(500),
      untilDestroyed(this)
    ).subscribe(keyword => {
      const trimmedKeyword = keyword.trim();

      if (!trimmedKeyword || trimmedKeyword.length < 0) return;

      const request: SearchProductRequest = {
        Keyword: trimmedKeyword,
        PageNumber: 1,
        PageSize: this.pageSize,
        Status: "",
        SortBy: "",
        SortDir: "",
        categoryId: "",
        fromPrice: "",
        toPrice: "",
        FilterByType: "TEN_VT",
        Year: new Date().getFullYear(),
        IsGetQd: true
      };
      this.createOrderStore.searchProductTonKho(request);
      this.pageSearch = 1;


      setTimeout(() => {
        if (this.scrollContainer) {
          this.scrollContainer.nativeElement.scrollTop = 0;
        }
      }, 0);

    });
  }

}
