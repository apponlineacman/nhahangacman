import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  ViewChild,
  Directive,
} from '@angular/core';
import { combineLatest, forkJoin, firstValueFrom } from 'rxjs';
import { CommonModule, DecimalPipe, Location } from '@angular/common';
import { ProductStore } from 'app/core/stores/product.store';
import { SearchProductRequest } from 'app/core/models/request/sale/search-product-request';
import { FormsModule } from '@angular/forms';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { InputNumberModule } from 'primeng/inputnumber';
import { CustomerSearchComponentComponent } from 'app/features/sales/sale/components/customer-search-component/customer-search-component.component';
import { PopUpComponent } from 'app/features/sales/sale/components/popup-component/popup-component.component';
import { NotificationService } from 'app/core/services/notification.service';
import { take } from 'rxjs/operators';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { AmPaginationComponent, AmButtonComponent } from '@hello_nam/ui-sdk';
import { ProductsCartComponentComponent } from 'app/features/sales/sale/components/products-cart-component/products-cart-component.component';
import { RoomService } from 'app/core/services/api/room.service';
import { RegularPaymentComponentComponent } from 'app/features/sales/sale/components/regular-payment-component/regular-payment-component.component';
import { distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { PaymentActionsComponent } from 'app/features/Order/order-test/pay-test/payment-actions.component';
import { OrderStore } from 'app/core/stores/sale.store';
import { PrintPopupComponent } from 'app/features/sales/sale/order-data/components/print-popup/print-popup.component';
import { SignalRService } from 'app/core/services/features/bill/bill.service';
import { ToastrService } from 'ngx-toastr';
import { OrderService } from 'app/core/services/api/order.service';
import { BillService } from 'app/core/services/api/bill.service';
import { billTypes } from 'app/core/constant/constant';
import { Router } from '@angular/router';
import { getKeyStorage } from '@shared/utils/utils';
import { PaymentPopupComponent, PaymentData, PaymentResult } from '../payment-popup/payment-popup.component';

@Component({
  selector: 'app-order-test',
  standalone: true,
  imports: [CommonModule, FormsModule, ScrollingModule, DecimalPipe, InputNumberModule, CustomerSearchComponentComponent,
    PopUpComponent, AmPaginationComponent, ProductsCartComponentComponent, PrintPopupComponent, PaymentActionsComponent, PaymentPopupComponent],
  templateUrl: './order-test.component.html',
  styleUrl: './order-test.component.css',
})
export class OrderTestComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('filterRow') filterRow!: ElementRef;
  isVisiblePrintPopup: boolean = false; isVisiblePdfPopup: boolean = false;
  // ===== Tab =====
  activeTab: string = 'rooms';
  menuFilterQuery: string = '';
  selectedMenuGroup: string = 'Tất cả';
  menuGroups: string[] = [];

  // ===== Search món (header) =====
  searchQuery: string = '';
  showSearchDropdown: boolean = false;
  searchResults: any[] = [];
  filteredMenuCount: number = 0;

  // ===== Search bar nâng cao =====
  showSearchBar: boolean = false;
  advancedSearchQuery: string = '';

  // ===== Filter khu vực =====
  allFilters: string[] = ['Tất cả', 'Tầng 1', 'Tầng 2', 'Tầng 3', 'Tầng 4', 'Tầng 5', 'Sân vườn', 'Sân thượng', 'Hồ bơi', 'VIP', 'VIP Cao cấp', 'Phòng riêng A', 'Phòng riêng B', 'Phòng riêng C', 'Bar', 'Lounge', 'Sảnh chính', 'Phòng họp', 'Karaoke 01', 'Karaoke 02'];
  visibleFilters: string[] = [];
  hiddenFilters: string[] = [];
  selectedFilter: string = 'Tất cả';
  isHiddenFilterSelected: boolean = false;
  showFilterDropdown: boolean = false;

  // ===== Status =====
  statusList = [
    { key: 'all', label: 'Tất cả', icon: 'fa-solid fa-list' },
    { key: 'empty', label: 'Trống', icon: 'fa-solid fa-circle-check' },
    { key: 'serving', label: 'Đang dùng', icon: 'fa-solid fa-utensils' },
    { key: 'reserved', label: 'Đặt trước', icon: 'fa-solid fa-bookmark' },
  ];
  selectedStatus: string = 'all';

  discountType: 'percent' | 'amount' = 'percent';
  discountValue: number = 0;
  discountAmount: number = 0;
  finalAmount: number = 0;
  applyTaxReduction: boolean = false;
  TAX_REDUCTION = 0.2;
  tinhChatDiscount: number = 0; // thêm property này

  // ===== Tables =====
  allTables: any[] = [];
  tables: any[] = [];
  selectedTable: any = null;
  orderMap: { [tableId: string]: any[] } = {};

  // ===== Menu =====
  menuData: any[] = [];
  filteredMenu: any[] = [];

  // ===== Tổng tiền (đọc từ store) =====
  itemCount: number = 0;
  totalAmount: number = 0;
  ckAmount: number = 0;
  salePriceAmount: number = 0;
  taxReductionAmount: number = 0;
  vatAmount: number = 0; // tổng tiền VAT từ store

  // ===== Order open time =====
  orderOpenTime: Date | null = null;

  // ===== Customer =====
  customerMap: { [tableId: string]: any } = {};

  // ===== Screen =====
  isMobile: boolean = false;

  // ===== Phân trang menu =====
  menuFirst: number = 0;
  menuPageSize: number = 20;
  pagedMenu: any[] = [];

  // ===== Ghi chú =====
  orderNote: string = '';

  // ===== Số khách =====
  guestCount: number | null = null;

  // ===== Ghép đơn =====
  showMergeModal: boolean = false;
  mergeTarget: any = null;

  get mergeableTables(): any[] {
    return this.allTables.filter(t =>
      t.status === 'serving' && t.id !== this.selectedTable?.id
    );
  }

  showPaymentPopup = false;
  paymentData: PaymentData | null = null;

  constructor(
    private location: Location,
    private cdr: ChangeDetectorRef,
    private productStore: ProductStore,
    private notify: NotificationService,
    public createOrderStore: CreateOrderStore,
    private roomService: RoomService,
    private orderStore: OrderStore,
    private signalService: SignalRService,
    private toastr: ToastrService,
    private orderService: OrderService,
    private billService: BillService,
    private router: Router,
  ) { }

  ngOnInit(): void {
    this.signalService.startConnection();
    this.checkScreenSize();
    this.loadRooms();
    this.loadProducts();
    this.applyFilters();
    this.updateVisibleFilters();



    combineLatest([
      this.createOrderStore.totalPrice$,
      this.createOrderStore.totalCk$,
      this.createOrderStore.totalQuantity$,
      this.createOrderStore.totalSalePrice$,
      this.createOrderStore.totalSaleAmount$
    ])
      .subscribe((values: any[]) => {
        const [total, ck, qty, salePrice, vatAmount] = values;
        this.totalAmount = total ?? 0;
        this.ckAmount = ck ?? 0;
        this.itemCount = qty ?? 0;
        this.salePriceAmount = salePrice ?? 0;
        this.vatAmount = vatAmount ?? 0;
        this.recalculateFromStore();
        this.cdr.detectChanges();
      });
    this.orderStore.getIsShowPopup$.pipe(
      // takeUntil(this.destroy$)
    ).subscribe(show => {
      if (show) {
        this.isVisiblePrintPopup = true;
        this.orderStore.setFieldStore({ key: 'isShowPopup', data: false });
      }
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.updateVisibleFilters(), 0);
    window.addEventListener('resize', this.onWindowResize);
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.onWindowResize);
  }

  // ─────────────────────────────────────────────
  // Tính toán từ store
  // ─────────────────────────────────────────────
  recalculateFromStore() {
    const totalBeforeCk = this.totalAmount + this.ckAmount;

    let manualDiscount = 0;
    if (this.discountType === 'percent') {
      manualDiscount = Math.round(totalBeforeCk * (this.discountValue / 100));
    } else {
      manualDiscount = this.discountValue;
    }

    // discountAmount = giảm tay + chiết khấu tinhChat==3 + giảm giá % từng item
    this.discountAmount = manualDiscount + this.ckAmount + this.salePriceAmount;

    let afterDiscount = totalBeforeCk - this.discountAmount;
    if (this.applyTaxReduction) {
      this.taxReductionAmount = Math.round(this.vatAmount * this.TAX_REDUCTION);
      afterDiscount = afterDiscount - this.taxReductionAmount;
    } else {
      this.taxReductionAmount = 0;
    }
    this.finalAmount = afterDiscount;

    if (this.selectedTable) {
      const t = this.allTables.find(t => t.id === this.selectedTable.id);
      if (t) t.totalAmount = this.finalAmount;
    }



    this.saveData();
    this.createOrderStore.updateCartField({ key: 'TONGTIEN', value: this.finalAmount });
    this.createOrderStore.updateCartField({ key: 'pttt', value: '4' }); // mặc định tiền mặt
    this.createOrderStore.updateCartField({ key: 'ts', value: '0' });
    this.createOrderStore.updateCartField({ key: 'ck', value: this.discountValue });
  }
  // ─────────────────────────────────────────────
  // Ghép đơn
  // ─────────────────────────────────────────────
  openMergeOrder() {
    if (!this.selectedTable) {
      this.notify.showToast('Chưa chọn bàn', 'Vui lòng chọn bàn trước!', 'warn');
      return;
    }
    this.mergeTarget = null;
    this.showMergeModal = true;
  }

  closeMergeOrder() {
    this.showMergeModal = false;
    this.mergeTarget = null;
  }

  selectMergeTarget(table: any) {
    this.mergeTarget = table;
  }

  confirmMerge() {
    if (!this.mergeTarget || !this.selectedTable) return;

    this.createOrderStore.cartsList$.pipe(take(1)).subscribe(carts => {
      // ✅ Lấy items từ store thay vì orderMap
      const targetCart = carts.find((c: any) => c.uuId === this.mergeTarget?.id);
      const targetItems = (targetCart?.items ?? []).map((i: any) => ({ ...i }));

      const currentCart = carts.find((c: any) => c.uuId === this.selectedTable?.id);
      if (!currentCart) return;

      const mergedItems: any[] = [...(currentCart.items ?? [])];
      targetItems.forEach((targetItem: any) => {
        const existing = mergedItems.find((i: any) => i.ID === targetItem.ID);
        if (existing) {
          existing.quantity += targetItem.quantity;
          existing.THANH_TIEN = existing.DON_GIA * existing.quantity;
        } else {
          mergedItems.push({ ...targetItem, UUID: this.generateUuid() });
        }
      });

      // Cập nhật cart bàn hiện tại + xóa cart bàn target trong cùng 1 lần
      const updatedCarts = carts.map((c: any) => {
        if (c.uuId === this.selectedTable?.id) {
          return { ...c, items: mergedItems, totalItems: mergedItems.length };
        }
        if (c.uuId === this.mergeTarget?.id) {
          return { ...c, items: [], totalItems: 0 }; // ✅ xóa target cùng lúc
        }
        return c;
      });

      this.createOrderStore.updateCarts(updatedCarts);
      this.createOrderStore.getCartsList();
      this.createOrderStore.getCurrentCart();

      // Xóa orderMap và localStorage của bàn target
      this.orderMap[this.mergeTarget!.id] = [];
      localStorage.removeItem('orderTime_' + this.mergeTarget!.id);
      localStorage.removeItem('orderNote_' + this.mergeTarget!.id);
      const t = this.allTables.find(t => t.id === this.mergeTarget!.id);
      if (t) { t.status = 'empty'; t.orderCode = ''; t.totalAmount = 0; }

      this.applyFilters();
      this.closeMergeOrder();
      this.notify.showToast('Thành công', `Đã ghép đơn từ ${this.mergeTarget!.name} vào ${this.selectedTable.name}`, 'success');
    });
  }

  // ─────────────────────────────────────────────
  // Mock Data
  // ─────────────────────────────────────────────
  loadRooms() {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i) ?? '';
      if (key.toLowerCase().includes('mau') || key.toLowerCase().includes('ky') || key.toLowerCase().includes('hieu')) {
        console.log(`localStorage[${key}] =`, localStorage.getItem(key));
      }
    }
    console.log('allTables ids:', this.allTables.map(t => ({ id: t.id, name: t.name })));
    forkJoin({
      rooms: this.roomService.getRooms(),
      orders: this.roomService.getOpenOrders()
    }).subscribe({
      next: ({ rooms, orders }) => {

        const roomList = rooms?.Data?.Data ?? [];
        const orderList = orders?.Data?.Data ?? [];

        // Map đơn hàng theo MA_BAN
        const orderByMaBan: { [key: string]: any } = {};
        orderList.forEach((o: any) => {
          const parts = o.MA_BAN?.split(' - ');
          const maBan = parts?.[0]?.trim(); // "N0100002"
          const nhom = maBan?.substring(0, 3); // "N01"
          const maBanCode = maBan?.substring(3); // "00002"
          if (nhom && maBanCode) {
            orderByMaBan[`${nhom}_${maBanCode}`] = o;
          }
        })
        const keys = getKeyStorage();
        const mauFromStorage = keys?.mauHd
          ? localStorage.getItem(keys.mauHd)?.replace(/"/g, '') ?? ''
          : '';
        const kyFromStorage = keys?.kyHieuHd
          ? localStorage.getItem(keys.kyHieuHd)?.replace(/"/g, '') ?? ''
          : '';
        // Build allTables dùng MA_BAN làm id
        this.allTables = roomList.map((r: any) => {
          const order = orderByMaBan[r.MA_BAN];
          const totalAmount = order
            ? (order.Products ?? []).reduce((sum: number, p: any) => sum + p.DON_GIA * p.SO_LUONG, 0)
            : 0;

          return {
            id: `${r.NHOM}_${r.MA_BAN}`,  // ✅ unique key
            roomId: String(r.ID),
            maBan: r.MA_BAN,
            name: r.TEN_BAN,
            area: r.NHOM,
            status: order ? 'serving' : 'empty',
            totalAmount,
            orderCode: order?.SO_DONHANG ?? '',
            barId: order?.BAR_ID ?? '',
            soKhach: order?.SO_KHACH ?? 0,
            thoiGianBd: order?.THOIGIAN_BD ?? '',
            products: order?.Products ?? [],
            kyHieuHd: order?.KYHIEU_HD ?? kyFromStorage,  // ← fallback từ localStorage
            mauFullHd: order?.MAUFULLHD ?? mauFromStorage
          };
        });

        // ✅ Merge với store local — override nếu cart có items
        this.createOrderStore.cartsList$.pipe(take(1)).subscribe(carts => {
          carts.forEach((cart: any) => {
            if (!cart.items?.length) return;
            const table = this.allTables.find(t => t.id === cart.uuId);
            if (table && table.status === 'empty') {
              // ✅ Bàn có cart local thì giữ serving
              table.status = 'serving';
              table.orderCode = localStorage.getItem('orderCode_' + table.id) ?? '';
              table.totalAmount = cart.items.reduce(
                (sum: number, i: any) => sum + (i.THANH_TIEN ?? 0), 0
              );
            }
          });


          this.tables = [...this.allTables];

          const areas = [...new Set(this.allTables.map(t => t.area).filter(Boolean))];
          this.allFilters = ['Tất cả', ...areas];

          // Trong loadRooms(), phần khôi phục bàn đang chọn — sửa lại:
          const savedTableId = localStorage.getItem('selectedTableId');

          if (savedTableId) {
            // Tìm chính xác trước
            let table = this.allTables.find(t => t.id === savedTableId);

            // ✅ Fallback: tìm theo maBan nằm trong savedTableId (xử lý format cũ)
            if (!table) {
              table = this.allTables.find(t =>
                savedTableId.includes(t.maBan) ||
                t.id.includes(savedTableId) ||
                savedTableId.endsWith('-' + t.maBan) ||
                savedTableId.startsWith(t.maBan)
              );
              if (table) {
                // Ghi lại đúng format mới
                localStorage.setItem('selectedTableId', table.id);
                console.log('✅ Đã migrate selectedTableId sang format mới:', table.id);
              }
            }

            if (table) {
              this.selectedTable = table;
              this.orderNote = localStorage.getItem('orderNote_' + table.id) ?? '';
              this.guestCount = Number(localStorage.getItem('guestCount_' + table.id)) || null;
              const savedTime = localStorage.getItem('orderTime_' + table.id);
              this.orderOpenTime = savedTime ? new Date(savedTime) : null;
              this.syncCartForTable(table);
              console.log('✅ Khôi phục bàn thành công:', table.name);
            } else {
              console.warn('❌ Không tìm được bàn, xóa savedTableId cũ:', savedTableId);
              localStorage.removeItem('selectedTableId');
            }
          }

          this.applyFilters();
          this.updateVisibleFilters();
          this.cdr.detectChanges();
        });
        console.log('allTables ids:', this.allTables.map(t => ({ id: t.id, name: t.name })));
      },
      error: () => {
        this.notify.showToast('Lỗi', 'Không tải được danh sách phòng/bàn', 'error');
      }
    });
  }
  loadProducts() {
    const req: SearchProductRequest = {
      Keyword: "",
      PageNumber: 1,
      PageSize: 260,
      Status: "",
      SortBy: "",
      SortDir: "",
      categoryId: "",
      fromPrice: "",
      toPrice: "",
      FilterByType: undefined,
      GroupCode: "",
      Year: new Date().getFullYear(),
      IsGetQd: false
    };

    this.productStore.getProductList(req);

    this.productStore.productVm$.subscribe((vm: any) => {
      const list = vm?.productList ?? [];
      if (list.length > 0) {
        this.menuData = list.map((p: any) => ({
          id: p.ID,
          name: p.TEN_VT,
          price: p.DON_GIA ?? 0,
          category: p.Category?.TEN_NHOM ?? p.NHOM ?? '',
          unitType: p.DV_TINH ?? '',
          code: p.MA_VT ?? '',
          group: p.NHOM ?? '',
          vat: p.THUE_VAT ?? null,
          categoryVat: p.Category?.VAT88 ?? null,
        }));
        this.filteredMenu = [...this.menuData];
        const groups = [...new Set(this.menuData.map(p => p.category).filter(Boolean))];
        this.menuGroups = ['Tất cả', ...groups];
        this.updatePagedMenu();
        this.cdr.detectChanges();
      }
    });
  }

  saveData() {
    localStorage.setItem('allTables', JSON.stringify(this.allTables));
    localStorage.setItem('orderMap', JSON.stringify(this.orderMap));
    localStorage.setItem('customerMap', JSON.stringify(this.customerMap));

    if (this.selectedTable?.id) {
      // ✅ Chỉ lưu khi thực sự có bàn được chọn
      localStorage.setItem('selectedTableId', this.selectedTable.id);
      localStorage.setItem('orderNote_' + this.selectedTable.id, this.orderNote);
      localStorage.setItem('guestCount_' + this.selectedTable.id, String(this.guestCount ?? ''));
    }
    // ✅ KHÔNG xóa selectedTableId nếu selectedTable là null/undefined
    // chỉ xóa khi user chủ động hủy đơn (cancelInvoice/payment)

    localStorage.setItem('discountValue', String(this.discountValue));
    localStorage.setItem('discountType', this.discountType);
    localStorage.setItem('applyTaxReduction', String(this.applyTaxReduction));
  }

  // ─────────────────────────────────────────────
  // Tab
  // ─────────────────────────────────────────────
  changeTab(tab: string) {
    this.activeTab = tab;
    if (tab === 'menu') {
      this.filteredMenu = [...this.menuData];
      this.menuFirst = 0;
      this.updatePagedMenu();
    }
  }

  // ─────────────────────────────────────────────
  // Search món (header)
  // ─────────────────────────────────────────────
  onSearchChange() {
    if (!this.searchQuery) {
      this.searchResults = [];
      this.filteredMenuCount = 0;
      this.showSearchDropdown = false;
      return;
    }
    const kw = this.searchQuery.toLowerCase();
    const all = this.menuData.filter(p => p.name.toLowerCase().includes(kw));
    this.filteredMenuCount = all.length;
    this.searchResults = all; // ← bỏ .slice(0,5), CDK tự xử lý render
    this.showSearchDropdown = true;
  }
  trackByProduct(index: number, product: any): any {
    return product.id;
  }
  onSearchFocus() {
    if (this.searchQuery) this.showSearchDropdown = true;
  }

  onSearchBlur() {
    setTimeout(() => (this.showSearchDropdown = false), 200);
  }

  onTableDoubleClick(table: any) {
    this.selectTable(table);
    this.changeTab('menu');
  }

  clearSearch() {
    this.searchQuery = '';
    this.searchResults = [];
    this.filteredMenuCount = 0;
    this.showSearchDropdown = false;
  }

  selectSearchResult(product: any) {
    this.addItem(product);
    this.clearSearch();
  }

  viewAllResults() {
    this.activeTab = 'menu';
    const kw = this.searchQuery.toLowerCase();
    this.filteredMenu = this.menuData.filter(p => p.name.toLowerCase().includes(kw));
    this.menuFirst = 0;
    this.updatePagedMenu();
    this.showSearchDropdown = false;
  }

  // ─────────────────────────────────────────────
  // Search bar nâng cao
  // ─────────────────────────────────────────────
  toggleSearchBar() {
    this.showSearchBar = !this.showSearchBar;
    if (!this.showSearchBar) {
      this.advancedSearchQuery = '';
      this.applyFilters();
    }
  }

  performAdvancedSearch() {
    const kw = this.advancedSearchQuery.toLowerCase();
    if (!kw) { this.applyFilters(); return; }
    this.tables = this.allTables.filter(t => {
      const inTable = t.name.toLowerCase().includes(kw) ||
        t.area.toLowerCase().includes(kw) ||
        (t.orderCode && t.orderCode.toLowerCase().includes(kw));
      const inItems = (this.orderMap[t.id] ?? [])
        .some((i: any) => i.productName?.toLowerCase().includes(kw));
      return inTable || inItems;
    });
  }

  // ─────────────────────────────────────────────
  // Filter menu
  // ─────────────────────────────────────────────
  filterMenuItems() {
    const kw = this.menuFilterQuery.toLowerCase();
    this.filteredMenu = this.menuData.filter(p => {
      const matchGroup = this.selectedMenuGroup === 'Tất cả' || p.category === this.selectedMenuGroup;
      const matchSearch = !kw || p.name.toLowerCase().includes(kw);
      return matchGroup && matchSearch;
    });
    this.menuFirst = 0;
    this.updatePagedMenu();
  }

  updatePagedMenu() {
    this.pagedMenu = this.filteredMenu.slice(this.menuFirst, this.menuFirst + this.menuPageSize);
  }

  onMenuPageChange(event: any) {
    this.menuFirst = event.first ?? 0;
    this.menuPageSize = event.rows ?? event.pageSize ?? 20;
    this.updatePagedMenu();
  }

  selectMenuGroup(group: string) {
    this.selectedMenuGroup = group;
    this.filterMenuItems();
  }

  selectFilter(filter: string) {
    this.selectedFilter = filter;
    this.showFilterDropdown = false;
    this.isHiddenFilterSelected = this.hiddenFilters.includes(filter);
    this.applyFilters();
  }

  toggleFilterDropdown(event: Event) {
    this.showFilterDropdown = !this.showFilterDropdown;
    event.stopPropagation();
  }

  applyFilters() {
    let result = [...this.allTables];
    if (this.selectedFilter && this.selectedFilter !== 'Tất cả') {
      result = result.filter(t => t.area === this.selectedFilter);
    }
    if (this.selectedStatus && this.selectedStatus !== 'all') {
      result = result.filter(t => t.status === this.selectedStatus);
    }
    this.tables = result;
  }

  updateVisibleFilters() {
    if (!this.filterRow?.nativeElement) {
      this.visibleFilters = this.allFilters;
      this.hiddenFilters = [];
      return;
    }

    this.visibleFilters = [...this.allFilters];
    this.hiddenFilters = [];
    this.cdr.detectChanges();

    const container = this.filterRow.nativeElement as HTMLElement;
    const containerWidth = container.offsetWidth - 80;
    const buttons = Array.from(container.querySelectorAll('.filter-btn')) as HTMLElement[];

    let totalWidth = 0;
    let cutIndex = this.allFilters.length;

    for (let i = 0; i < buttons.length; i++) {
      totalWidth += buttons[i].offsetWidth + 6;
      if (totalWidth > containerWidth) {
        cutIndex = i;
        break;
      }
    }

    this.visibleFilters = this.allFilters.slice(0, cutIndex);
    this.hiddenFilters = this.allFilters.slice(cutIndex);
    this.isHiddenFilterSelected = this.hiddenFilters.includes(this.selectedFilter);
    this.cdr.detectChanges();
  }

  // ─────────────────────────────────────────────
  // Status
  // ─────────────────────────────────────────────
  selectStatus(key: string) {
    this.selectedStatus = key;
    this.applyFilters();
  }

  // ─────────────────────────────────────────────
  // Tables
  // ─────────────────────────────────────────────
  selectTable(table: any) {
    this.selectedTable = table;

    if (table.status === 'serving') {
      const keys = getKeyStorage(); // dùng đúng hàm getKeyStorage

      const mauVal = keys?.mauHd
        ? localStorage.getItem(keys.mauHd)?.replace(/"/g, '')
        : null;
      const kyVal = keys?.kyHieuHd
        ? localStorage.getItem(keys.kyHieuHd)?.replace(/"/g, '')
        : null;

      if (mauVal) table.mauFullHd = mauVal;
      if (kyVal) table.kyHieuHd = kyVal;
      this.selectedTable = { ...table };
    }
    const saved = localStorage.getItem('orderTime_' + table.id);
    this.orderOpenTime = saved ? new Date(saved) : null;
    this.orderNote = localStorage.getItem('orderNote_' + table.id) ?? '';
    this.guestCount = Number(localStorage.getItem('guestCount_' + table.id)) || null;

    const barId = table.barId || table.roomId || '';
    this.createOrderStore.updateCartField({ key: 'MA_BAN', value: table.maBan });
    this.createOrderStore.updateCartField({ key: 'BAR_ID', value: barId });
    this.createOrderStore.updateCartField({ key: 'SO_KHACH', value: table.soKhach || 0 });

    this.syncCartForTable(table);
    if (table.status === 'empty') {
      setTimeout(() => {
        this.createOrderStore.updateCartField({ key: 'shop_id', value: '' });
        this.createOrderStore.updateCartField({ key: 'soHd', value: '' });
      }, 60);
    }
    this.saveData();
    this.cdr.detectChanges();
  }

  private syncCartForTable(table: any) {
    this.createOrderStore.cartsList$.pipe(take(1)).subscribe(carts => {
      const existingCart = carts.find((c: any) => c.uuId === table.id);

      if (existingCart) {
        this.createOrderStore.selectTab(existingCart);
      } else {
        this.createOrderStore.addTabForTable({ uuId: table.id, name: table.name });
      }

      const barId = table.barId || table.roomId || ''; // ← đã tính đúng

      setTimeout(() => {
        this.createOrderStore.getCartsList();
        this.createOrderStore.getCurrentCart();
        this.createOrderStore.updateCartField({ key: 'MA_BAN', value: table.maBan });
        this.createOrderStore.updateCartField({ key: 'BAR_ID', value: barId }); // ← dùng barId đã fallback
        this.createOrderStore.updateCartField({ key: 'SO_KHACH', value: table.soKhach || 0 });
        this.cdr.detectChanges();
      }, 50);
    });
  }

  onCustomerSelected(customer: any) {
    if (this.selectedTable) {
      this.customerMap = { ...this.customerMap, [this.selectedTable.id]: customer };
      this.createOrderStore.updateCartField({ key: 'customer', value: customer });
      this.saveData();
      this.cdr.detectChanges();
    }
  }

  onCustomerCleared() {
    if (this.selectedTable) {
      const newMap = { ...this.customerMap };
      delete newMap[this.selectedTable.id];
      this.customerMap = newMap;
      this.saveData();
      this.cdr.detectChanges();
    }
  }

  // ─────────────────────────────────────────────
  // Menu & Order
  // ─────────────────────────────────────────────
  addItem(product: any) {
    if (!this.selectedTable) {
      this.notify.showToast('Chưa chọn bàn', 'Vui lòng chọn bàn trước khi thêm món!', 'warn');
      return;
    }

    const newProduct = {
      ID: product.id,
      UUID: this.generateUuid(),
      DON_GIA: product.price,
      TEN_VT: product.name,
      MA_VT: product.code,
      NHOM: product.group,
      DV_TINH: product.unitType,
      THUE_VAT: product.vat,
      Category: { VAT88: product.categoryVat },
      SO_LUONG_ORDER: 1,
      SO_LUONG_TRA: 0,
      quantity: 1,
      SO_LUONG: 1,
      THANH_TIEN: product.price,
      tinhChat: 1,
      TILE_GGIA: 0,
      TIEN_GGIA: 0,
      isShowNote: false,
      note: '',
      productId: product.id,
      productName: product.name,
      unitPrice: product.price,
      totalPrice: product.price,
      unitType: product.unitType,
      code: product.code,
      group: product.group,
    };

    // Đảm bảo đúng tab đang active trước khi thêm
    this.createOrderStore.cartsList$.pipe(take(1)).subscribe(carts => {
      const currentCart = carts.find((c: any) => c.uuId === this.selectedTable?.id);
      if (currentCart) {
        this.createOrderStore.selectTab(currentCart);
      }

      // Khởi tạo bàn nếu đây là món đầu tiên
      const isFirstItem = !currentCart?.items?.length;
      if (isFirstItem) {
        this.initTableOnFirstItem();
      }

      this.createOrderStore.selectProductToTab({ product: newProduct, isTonKho: false });

      setTimeout(() => {
        this.createOrderStore.getCartsList();
        this.createOrderStore.getCurrentCart();

        // Sync SO_LUONG_ORDER = quantity sau mỗi lần thêm
        this.createOrderStore.cartsList$.pipe(take(1)).subscribe(updatedCarts => {
          const cart = updatedCarts.find((c: any) => c.uuId === this.selectedTable?.id);
          if (cart) {
            const items = cart.items ?? [];
            // Cập nhật SO_LUONG_ORDER = quantity cho tất cả items
            items.forEach((item: any) => {
              this.createOrderStore.changeItemsQd({
                key: 'SO_LUONG_ORDER',
                value: item.quantity,
                product: item
              });
            });

            this.orderMap[this.selectedTable!.id] = items.map((i: any) => ({ ...i }));
            this.recalculateFromStore();
          }
        });

        this.cdr.detectChanges();
      }, 50);
    });
  }

  private initTableOnFirstItem() {
    const t = this.allTables.find(t => t.id === this.selectedTable!.id);
    if (t && !t.orderCode) {
      const now = new Date();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const prefix = `DH${month}_`;

      const existingNumbers = this.allTables
        .map(tb => tb.orderCode)
        .filter(code => code?.startsWith(prefix))
        .map(code => parseInt(code.replace(prefix, ''), 10))
        .filter(n => !isNaN(n));

      const nextNumber = existingNumbers.length > 0
        ? Math.max(...existingNumbers) + 1
        : 1;

      const code = `${prefix}${String(nextNumber).padStart(5, '0')}`;
      t.status = 'serving';
      t.orderCode = code;
      this.selectedTable = { ...this.selectedTable, status: 'serving', orderCode: code };
      localStorage.setItem('orderCode_' + t.id, code);
      this.createOrderStore.updateCartField({ key: 'shop_id', value: '' });
      this.createOrderStore.updateCartField({ key: 'soHd', value: '' });
    }

    if (!localStorage.getItem('orderTime_' + this.selectedTable!.id)) {
      localStorage.setItem('orderTime_' + this.selectedTable!.id, new Date().toISOString());
      this.orderOpenTime = new Date();
    }



    this.applyFilters(); // ← nằm ngoài if
    this.saveData();     // ← nằm ngoài if
  }                      // ← đóng method

  private generateUuid(): string {
    return 'xxxx-xxxx-xxxx-xxxx'.replace(/[x]/g, () =>
      ((Math.random() * 16) | 0).toString(16)
    );
  }

  cancelInvoice() {
  if (!confirm('Hủy đơn hàng này?')) return;

  if (this.selectedTable) {
    this.createOrderStore.cartsList$.pipe(take(1)).subscribe(carts => {
      const updatedCarts = carts.map((c: any) =>
        c.uuId === this.selectedTable?.id
          ? { ...c, items: [], totalItems: 0, shop_id: '', soHd: '', code: '' } // ✅ chỉ xóa bàn đang chọn
          : c  // ✅ các bàn khác giữ nguyên
      );

      this.createOrderStore.updateCarts(updatedCarts);
      this.createOrderStore.getCurrentCart();
    });

    delete this.customerMap[this.selectedTable.id];
    this.orderMap[this.selectedTable.id] = [];
    localStorage.removeItem('selectedTableId');
    localStorage.removeItem('orderTime_' + this.selectedTable.id);
    localStorage.removeItem('orderNote_' + this.selectedTable.id);
    localStorage.removeItem('guestCount_' + this.selectedTable.id);
    this.orderNote = '';
    this.orderOpenTime = null;
    this.guestCount = null;

    const t = this.allTables.find(t => t.id === this.selectedTable.id);
    if (t) {
      t.status = 'empty';
      t.orderCode = '';
      t.totalAmount = 0;
    }

    this.selectedTable = { ...this.selectedTable, orderCode: '', status: 'empty' };
    this.createOrderStore.removeCustomer();
  }

  this.totalAmount = 0;
  this.finalAmount = 0;
  this.itemCount = 0;
  this.discountAmount = 0;
  this.applyFilters();
  this.saveData();
  this.cdr.detectChanges();
}

  payment() {
    if (this.itemCount === 0) return;

    if (this.selectedTable) {
      // Xóa cart trong store
      this.createOrderStore.cartsList$.pipe(take(1)).subscribe(carts => {
        const updatedCarts = carts.map((c: any) =>
          c.uuId === this.selectedTable?.id
            ? { ...c, items: [], totalItems: 0 }
            : c
        );
        this.createOrderStore.updateCarts(updatedCarts);
      });

      delete this.customerMap[this.selectedTable.id];
      this.orderMap[this.selectedTable.id] = [];
      localStorage.removeItem('selectedTableId');
      localStorage.removeItem('orderTime_' + this.selectedTable.id);
      localStorage.removeItem('orderNote_' + this.selectedTable.id);
      this.createOrderStore.removeCustomer();
      this.orderNote = '';
      this.orderOpenTime = null;

      const t = this.allTables.find(t => t.id === this.selectedTable.id);
      if (t) { t.status = 'empty'; t.orderCode = ''; t.totalAmount = 0; }

      this.selectedTable = null;
    }

    this.totalAmount = 0;
    this.finalAmount = 0;
    this.itemCount = 0;
    this.discountAmount = 0;
    this.applyFilters();
    this.saveData();
    this.changeTab('rooms');
    this.cdr.detectChanges();
  }

  // ─────────────────────────────────────────────
  // Customer
  // ─────────────────────────────────────────────
  get currentCustomer(): any {
    return this.selectedTable ? this.customerMap[this.selectedTable.id] ?? null : null;
  }

  clearCustomer(event: Event) {
    event.stopPropagation();
    if (this.selectedTable) {
      delete this.customerMap[this.selectedTable.id];
      this.saveData();
      this.cdr.detectChanges();
    }
  }

  goBack() {
    this.location.back();
  }

  // ─────────────────────────────────────────────
  // Helpers
  // ─────────────────────────────────────────────
  private checkScreenSize() {
    this.isMobile = window.innerWidth <= 920;
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.checkScreenSize();
  }

  private onWindowResize = () => {
    this.updateVisibleFilters();
    this.cdr.detectChanges();
  };

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    this.showFilterDropdown = false;
  }

  trackByitemUUID(index: number, item: any): string {
    return item.UUID + '_' + (item._v ?? 0);
  }

  onTinhChatChange(item: any) {
    const newThanhTien = (item.tinhChat == 2 || item.tinhChat == 4 || item.tinhChat == 6)
      ? 0
      : (item.DON_GIA ?? item.unitPrice) * item.quantity;

    this.createOrderStore.setFeature({ product: item, value: item.tinhChat });
    this.createOrderStore.setTt({ product: item, value: newThanhTien });
    this.createOrderStore.changeSalePrice({
      product: item,
      TIEN_GGIA: Math.round(newThanhTien * (item.TILE_GGIA ?? 0) / 100),
      TILE_GGIA: item.TILE_GGIA ?? 0
    });
    this.createOrderStore.getCurrentCart();
    this.cdr.detectChanges();
  }

  onPopupSelect(event: { item: any, value: number }) {
    this.onTinhChatChange({ ...event.item, tinhChat: event.value });
  }


  showPopupHandlePdf() {
    console.log('Xem PDF');
  }


  showPopupHandlePrint() {
    console.log('In hóa đơn');
  }

  confirm(type: string) {
    console.log('Thanh toán', type);
  }

private isPrinting = false;

async onPrintReady(shopId: string) {
    console.log('=== onPrintReady ===', shopId);
    if (!shopId || this.isPrinting) {
        console.warn('=== BLOCKED ===', { shopId, isPrinting: this.isPrinting });
        return;
    }
    this.isPrinting = true;
    this.orderStore.setFieldStore({ key: 'base64Url', data: null });
    

    this.billService.printerBill(billTypes[1]).subscribe({
        next: async (item) => {
            console.log('=== printerBill response ===', item);
            this.signalService.joinGroup(item?.Data?.JobId);
            for (let i = 0; i < 15; i++) {
                await new Promise(r => setTimeout(r, 500));
                const url = await firstValueFrom(this.orderStore.getBase64Url$);
                console.log(`=== poll ${i} base64Url length ===`, url?.length ?? 0);
                if (url && url.length > 100) {
                    this.isVisiblePrintPopup = true;
                    this.isPrinting = false;
                    this.cdr.detectChanges();
                    return;
                }
            }
            this.isPrinting = false;
            this.toastr.error('Timeout - không nhận được dữ liệu bill');
        },
        error: (err) => {
            console.error('=== printerBill error ===', err);
            this.isPrinting = false;
        }
    });
}
onPdfReady(shopId: string) {
    if (!shopId) {
        this.toastr.error('Không tìm thấy mã đơn hàng');
        return;
    }
    this.isVisiblePrintPopup = true;
    this.cdr.detectChanges();
}
  // ← Sửa handleConfirm
  handleConfirm(type: string) {
    if (!confirm('Xác nhận thanh toán?')) return;

    if (type === 'TTPRINT') {
      this.isVisiblePrintPopup = true;
    }

    // Gọi payment method
    this.payment();

    console.log('Thanh toán loại:', type);
  }
  onClosePrintPopup() {
    this.isVisiblePrintPopup = false;

    // Reset shop_id để lần in tiếp theo tạo đơn mới thay vì update
    this.createOrderStore.updateCartField({ key: 'shop_id', value: '' });
    this.createOrderStore.updateCartField({ key: 'soHd', value: '' });

    this.cdr.detectChanges();
  }
  goToKitchen() {
    this.router.navigate(['/kitchen']); // đổi route theo dự án
  }

  goToReservation() {
    this.router.navigate(['/reservation']); // đổi route theo dự án
  }
  openPaymentPopup(): void {
    this.createOrderStore.getCurrentCart$.pipe(take(1)).subscribe(cart => {
      const customer = this.selectedTable
        ? this.customerMap[this.selectedTable.id] ?? cart?.customer ?? null
        : null;

      this.paymentData = {
        tableName: this.selectedTable?.name || '',
        area: this.selectedTable?.area,
        orderCode: this.selectedTable?.orderCode,
        openTime: new Date(),

        customerName: customer?.TEN_VT || '',   // ← đổi thành TEN_VT
        customerPhone: customer?.TEL || '',      // ← đổi thành TEL

        items: (cart?.items || []).map((p: any) => ({
          name: p.productName || p.TEN_VT || p.name || '',
          qty: p.quantity ?? p.SO_LUONG ?? 1,
          price: p.DON_GIA ?? p.unitPrice ?? p.price ?? 0,
          unitType: p.DV_TINH || p.unitType || '',
          note: p.note || '',
        })),

        subTotal: this.totalAmount + this.ckAmount,
        discountAmount: this.discountAmount,
        taxReductionAmount: this.taxReductionAmount,
        totalAmount: this.finalAmount
      };

      this.showPaymentPopup = true;
    });
  }

  handlePayment(result: PaymentResult): void {
    this.showPaymentPopup = false;

    if (result.action === 'confirm') {
      this.handleConfirm('TT');
    }
    if (result.action === 'print') {
      this.handleConfirm('TTPRINT');
    }
    // pdf: handleConfirm hoặc logic riêng nếu cần
  }
}
