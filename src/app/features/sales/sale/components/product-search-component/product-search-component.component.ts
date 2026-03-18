import { ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { debounceTime, firstValueFrom, Observable, Subject, Subscription } from 'rxjs';
import { AsyncPipe, NgClass, NgIf } from '@angular/common';
import { animate, style, transition, trigger } from '@angular/animations';
import { CreateOrderStore } from '../../../../../core/stores/create-order.store';
import { SearchProductRequest } from '../../../../../core/models/request/sale/search-product-request';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { InfinityScrollDirective } from '@shared/directives/infinity-scroll.directive';
import { FormatCurrencyPipe } from 'app/core/pipes/format-currency.pipe';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { AmCheckboxComponent } from '@hello_nam/ui-sdk';
import { TooltipModule } from 'primeng/tooltip';
import { ToastrService } from 'ngx-toastr';
import { IndexedDbService } from 'app/core/services/features/indexdb.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { SharedModule } from '../../order-create/mobile/sale-search-customer-mobile/scroll.module';
import { maxItemPerInvoice } from '@shared/utils/utils';

@UntilDestroy()
@Component({
  selector: 'app-product-search-component',
  imports: [
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    FormsModule,
    NgIf,
    AsyncPipe,
    NgClass,
    AmInputComponent,
    InfinityScrollDirective,
    FormatCurrencyPipe,
    AmCheckboxComponent,
    TooltipModule,
    SharedModule,
    AmCheckboxComponent
  ],
  templateUrl: './product-search-component.component.html',
  styleUrl: './product-search-component.component.css',
  animations: [
    trigger('fadeInOut', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(5px)' }),
        animate('200ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ]),
      transition(':leave', [
        animate('150ms ease-in', style({ opacity: 0, transform: 'translateY(5px)' }))
      ])
    ])
  ]
})
export class ProductSearchComponentComponent implements OnInit, OnDestroy {
  @ViewChild('scrollContainer') scrollContainer?: ElementRef<any>;

  searchValue: string = '';
  changeSearch: string = '';
  dataVm$: Observable<any>;
  isShowSearchResult: boolean = false;
  hasFetchedProducts: boolean = false;
  searchSubject = new Subject<string>();
  subscription!: Subscription;
  isDropdown: boolean = false;

  page: number = 1;
  pageSearch: number = 1;
  pageSize: number = 10;
  dataKeyGaimVm$: Observable<any>;
  isTonKho: boolean = false;

  tonKho: any;
  isItemManyPrice: any;


  constructor(
    private createOrderStore: CreateOrderStore,
    private cdr: ChangeDetectorRef,
    private keyGaim: KeygaimStore,
    private toastr: ToastrService,
    private cacheService: IndexedDbService
  ) {
    this.dataVm$ = this.createOrderStore.dataSearchVm$;
    this.dataKeyGaimVm$ = this.keyGaim.dataKeygaimVm$;
    this.pageSearch = 1;
    this.page = 1;

    this.createOrderStore.setProducts();
    this.createOrderStore.setProductsTonKho();
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  ngOnInit() {
    this.search();
    this.keyGaim.getConfigTonKho("SHOP_TONKHO");

    this.keyGaim.tonKho$.pipe(untilDestroyed(this)).subscribe(item => {
      if (item?.isTonKho == '1') {
        this.tonKho = "1";
        this.searchTonKho();
        this.getAllDataTonKho();
      }
    });

    this.createOrderStore.getDoneOrder$.pipe(untilDestroyed(this)).subscribe(item => {
      this.searchValue = "";
      this.createOrderStore.resetOrderCheck();
    })
  }

  onChangeSearch(keyword: any) {
    if (keyword == '' || keyword == null || keyword == undefined) {
      this.createOrderStore.resetSearchField();
    }
    this.searchSubject.next(keyword);
    this.searchValue = keyword;
  }

  search() {
    this.subscription = this.searchSubject.pipe(
      debounceTime(200),
      // distinctUntilChanged(),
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
      this.createOrderStore.searchProduct(request);
      this.pageSearch = 1;


      // setTimeout(() => {
      //   if (this.scrollContainer) {
      //     this.scrollContainer.nativeElement.scrollTop = 0;
      //   }
      // }, 0);

    });
  }

  searchTonKho() {
    this.subscription = this.searchSubject.pipe(
      debounceTime(200),
      untilDestroyed(this)
    ).subscribe(keyword => {
      const trimmedKeyword = keyword.trim();
      // this.createOrderStore.setProductTonKho();

      // this.createOrderStore.setProductsTonKho();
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
      // setTimeout(() => {
      //   if (this.scrollContainer) {
      //     this.scrollContainer.nativeElement.scrollTop = 0;
      //   }
      // }, 0);
    });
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
      if (this.page == 1) {
        this.createOrderStore.setProductReady();
      }

      this.createOrderStore.getAllProductsNoCache(request);
      // this.getAllDataTonKho();

    } else {
      if (this.page == 1) {
        this.createOrderStore.setProductReady();
      }
      this.createOrderStore.getAllProducts(request);

    }
  }

  async getAllDataCache() {
    const request: SearchProductRequest = {
      Keyword: "",
      PageNumber: this.page,
      PageSize: 2000,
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


    this.createOrderStore.getAllProductsCache(request);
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

    if (this.page == 1) {
      this.createOrderStore.setProductTonKho();
    }
    this.createOrderStore.getAllProductsTonKhoNoCache(request);

  }

  trackById(index: number, item: any): number {
    return item.id;
  }

  showPopUp() {
  }

  async selectProductToTab(item: any, isTonKho: any) {
    var products = await firstValueFrom(this.createOrderStore.getProducts$);
    if (products?.length > maxItemPerInvoice) {
      this.toastr.error("Tối đa 500 sản phẩm trên 1 hóa đơn.");
      return;
    }
    if (this.isItemManyPrice) {
      this.createOrderStore.selectProductToTabManyPrice({ product: item, isTonKho: isTonKho });
    } else {
      this.createOrderStore.selectProductToTab({ product: item, isTonKho: isTonKho });
    }
    this.createOrderStore.resetSearchFieldProduct({ type: 'product', isRemoveKeyWord: false });
    this.createOrderStore.getCurrentCart();
    this.createOrderStore.setType({ type: 'product-all', isDropdown: false })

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
    this.createOrderStore.setType({ type: 'product-all', isDropdown: false })
  }

  onDropdownProduct(isDropdown: boolean, isCheckTonKho?: boolean) {
    if (!isDropdown) {
      this.createOrderStore.setType({ type: 'product-all', isDropdown: true })
    } else {
      this.createOrderStore.setType({ type: 'product-all', isDropdown: false })
    }

    if (isCheckTonKho == true) {
      this.getAllDataTonKho();
    } else {
      this.getAllData();
    }
  }

  //truoc mat chỉ có thêm sản phẩm vào mảng thui á
  onSrcoll(event: any) {
    if (!this.atBottom(event)) {
      return;
    }

    const previousScrollTop = event.target.scrollTop;

    this.page = this.page + 1;
    //kiêm tra xem is end record chưa
    if (this.isTonKho) {
      this.getAllDataTonKho();
    } else {
      this.getAllData();
    }
    setTimeout(() => {
      // const newScrollHeight = event.target.scrollHeight;
      // const diff = newScrollHeight - previousScrollHeight;
      event.target.scrollTop = previousScrollTop;
    });
  }

  onSrcolldFn($event: any, isTonKho?: any) {
    this.page = this.page + 1;

    //kiêm tra xem is end record chưa
    if (isTonKho) {
      this.getAllDataTonKho();

    } else {

      this.getAllData();
    }
  }

  onSrcolldFnTonKho() {
    this.onSrcolldFn(true);
  }

  onSrcollSearch($event: any, isTonKho?: any) {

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

  onSrcollSearchTonKho() {
    this.onSrcollSearch(true)
  }

  private atBottom(event: any) {
    const tracker = event.target;
    const limit = Math.ceil(tracker.scrollHeight - tracker.clientHeight);
    const scollToTop = Math.ceil(event.target.scrollTop);

    return scollToTop == limit;
  }

  onImageError(event: any) {
    // event.target.src = '/assets/images/noImage.jpg';
    event.target.src = '/assets/images/mobile/product/1.png';
  }

  changeTonKho($event: any) {
    this.page = 1;
    this.pageSize = 10;
    this.createOrderStore.setIsTonKhoCheckbox($event);
    this.onDropdownProduct(true);
    // this.createOrderStore.setProducts();
  }

  isScrollTop($event: any) {
    const target = $event.target as HTMLElement;
    const scrollTop = target.scrollTop;
    const scrollHeight = target.scrollHeight;
    const clientHeight = target.clientHeight;

    if (scrollTop + clientHeight >= scrollHeight) {

      return false;
    } else {

      return true;
    }
  }
  handleChange($event: any) {
    this.isItemManyPrice = $event;

  }
}
