import { ComponentStore } from '@ngrx/component-store';

import { DestroyRef, Inject, inject, Injectable, Injector } from '@angular/core';
import { Router } from '@angular/router';

import { catchError, distinctUntilChanged, EMPTY, exhaustMap, filter, firstValueFrom, from, interval, map, Observable, of, Subject, Subscription, switchMap, take, takeUntil, tap, withLatestFrom } from 'rxjs';

import { tapResponse } from '@ngrx/operators';
import { ProductService } from '../services/api/product.service';
import { AuthService } from '../services/api/auth.service';
import { OrderService } from '../services/api/order.service';
import { CusStorageManager } from '../services/storage.service';
import { ApiResponse } from '../models/api-response';
import { SearchProductRequest } from '../models/request/sale/search-product-request';
import { SearchCustomerRequest } from '../models/request/sale/search-customer-request';
import { CreateOrderRequest, CreateSignXmlRequest, OrderCreateReq, OrderCreateTemp, PrintPdfReq, OrderDetail } from '../models/request/sale/create-order-request';
import { CustomerService } from '../services/api/customer.service';
import { BillService } from '../services/api/bill.service';
import { isEqual } from 'lodash';
import { getKeyStorage, notiTime, timeToInterval, timeToLiveCache } from '@shared/utils/utils';
import { AuthStore } from './auth.store';
import { OrderStore } from './sale.store';
import { ToastrService } from 'ngx-toastr';
import { SearchOrderRequest } from '../models/request/sale/search-order-request';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { billTypes, uploadPathServer } from '../constant/constant';
import { MessageService } from 'primeng/api';
import { KeygaimStore } from './keygaim.store';
import { ProductStore } from './product.store';
import { LoadingService } from '../services/loading.service';
import { SignalRService } from '../services/features/bill/bill.service';
import { IndexedDbService } from '../services/features/indexdb.service';
declare var $: any;

interface ProductModel {
    productId: number,
    productName: string,
    price: number,
    unit: string,
    description: string,
    salePrice: number,
    stock: number,
    categoryId: number,
    productCode: string,
    quantity: string,
    uuId: string
}

interface CreateOrderModel {
    uuId: string;
    items: [],
    type: string,
    totalItems: number,
    code: string,
    pttt: string,
    note: string,
    ck: string,
    ts: string,
    isSaleTwentyPercent?: any,
    taxSaleAmount: number,
    invoiceType: string,
    rootInvoiceId: string,
    shop_id?: string
}
interface CartItem {
    id: number;
    note?: string;
    name: string;
    price: number;
}
export interface CreateOrderState {
    // creating invoice
    getCreateOrderLoading: boolean;
    carts: CreateOrderModel[];
    currentCart: any;
    isOverflowTabs: boolean;

    // search invoice
    //kiểm tra xem đã search chưa
    completing: boolean;
    //the result from searching
    suggesions: any;
    //search value
    searchParam: { [key: string]: string };

    //for dropdown
    suggestionsReady: any;
    suggestionsProductReady: any;
    isEndGetAllProductRecords: any;
    isEndGetAllCustomerRecords: any;
    hasMore: any


    //index of the item
    selectedIndex: number;

    //type search vd customer or product
    type: string;
    isDropdownSearchCustomer: boolean;
    isDropdownSearchProduct: boolean;

    doneOrder: boolean;
    isLoading: boolean;
    isLoadingBtn: boolean;
    products: any;
    idEditProductName: string;

    isPrinting: boolean;
    customerMobile: any;
    extraCustomerMobile: any;
    jobIdBill: any;

    //ton kho
    productsTonKho: any;
    suggestionsProductTonKhoReady: any;
    isEndGetAllProductTonKhoRecords: any;
    suggestionsTonKho: any;
    hasMoreTonKho: any;
    // suggesions: any;
    isTonKho: any;

    isErrorIntrust: any;

    isSetTemplateDefault: any;
    tienKhachTra: any;


}

@Injectable({ providedIn: 'root' })
export class CreateOrderStore extends ComponentStore<CreateOrderState> {
    private saleActive = getKeyStorage()?.sale_ActiveId;
    private destroy = inject(DestroyRef);
    private saleTabs = getKeyStorage()?.saleTabs;
    private keygaimStore = inject(KeygaimStore);
    // private readonly stopPolling$ = new Subject<void>();
    private pollingSub?: Subscription;
    private pollStop?: Subscription;

    constructor(
        private router: Router,
        private productService: ProductService,
        private customerServiceApi: CustomerService,
        private authService: AuthService,
        private orderService: OrderService,
        private billService: BillService,
        private authStore: AuthStore,
        private injector: Injector,
        private orderStore: OrderStore,
        private toastr: ToastrService,
        private messageService: MessageService,
        private cacheService: IndexedDbService,
        private productStore: ProductStore,
        @Inject(LoadingService) private loadingService: LoadingService,
    ) {

        super(<CreateOrderState><unknown>{
            carts: [],
            currentCart: null,
            searchParam: {},
            products: [],
            productAllTonKho: [],
            isEndGetAllProductRecords: true,
            isEndGetAllCustomerRecords: true,
            isDropdownSearchProduct: false,
            isDropdownCustomerSearch: false,
            suggestionsProductReady: [],
            suggestionsProductTonKhoReady: [],
            isTonKho: false,
            isEndGetAllProductTonKhoRecords: true,
        });

        this.initialData();
        this.getCartsList();
        this.getCurrentCart();
        this.authStore.mst$.subscribe(item => {
            this.saleActive = getKeyStorage()?.sale_ActiveId;
            this.saleTabs = getKeyStorage()?.saleTabs;
        });
    }

    //cart area
    readonly cartsList$ = this.select((state) => state.carts);
    readonly totalCart$ = this.select((state) => state.carts.length);
    readonly getCreateOrderLoading$ = this.select((state) => state.getCreateOrderLoading);
    readonly getCurrentCart$ = this.select((state) => state.currentCart);
    readonly getIsOverflowTab$ = this.select((state) => state.isOverflowTabs);
    readonly getIsLoading$ = this.select((state) => state.isLoading);
    readonly getLoadingBtn$ = this.select((state) => state.isLoadingBtn);
    readonly getIsPrinting$ = this.select((state) => state.isPrinting);
    readonly getProducts$ = this.select(this.getCurrentCart$, (cart) => {
        return cart?.items || [];
    });
    readonly currentCartItems$ = this.select((state) => {
        const cart = state.carts.find(c => c.uuId === this.getCurrentIdInvoice());
        return cart?.items;
    });

    readonly totalQuantity$ = this.currentCartItems$.pipe(
        map(items => items?.reduce((sum, item: any) => sum + item.quantity, 0) ?? 0),
        distinctUntilChanged() // tự động bỏ emit lại nếu kết quả giống nhau
    );

    readonly totalPrice$ = this.currentCartItems$.pipe(
        // tap(items => {
        //     console.log('🧩 items trong currentCartItems$', items);
        //     let sum = 0;
        //     items?.forEach((item: any, index: number) => {
        //         if (item.tinhChat == 3) {
        //             sum = sum - item?.THANH_TIEN;
        //             console.log(item?.THANH_TIEN, ' THANH TIEN');

        //         }else {
        //             sum += item?.THANH_TIEN;
        //             //XỬ LSY NHIỀU THUẾ SUẤT CS KKKNT

        //         }
        //         console.log(`Item ${index}:`, item?.THANH_TIEN);
        //     });
        //     console.log(sum - 500000, ' sum');

        // }),
        map(items => items?.reduce((sum, item: any) => sum + (item?.tinhChat == 4 || item?.tinhChat == 6 || item?.tinhChat == 2 ? 0 : (item?.tinhChat == 3 ? (- item.THANH_TIEN) : item.THANH_TIEN)), 0) ?? 0),

        distinctUntilChanged()
    );

    readonly totalSalePrice$ = this.currentCartItems$.pipe(

        map(items => items?.reduce((sum, item: any) => sum + (item?.tinhChat == 4 || item?.tinhChat == 6 || item?.tinhChat == 2 || item?.tinhChat == 3 ? 0 : item.TILE_GGIA * item.THANH_TIEN / 100), 0) ?? 0),
        distinctUntilChanged()
    );

    readonly totalCk$ = this.currentCartItems$.pipe(
        map(items => items?.reduce((sum, item: any) => sum + (item?.tinhChat == 3 ? item.THANH_TIEN : 0), 0) ?? 0),
        distinctUntilChanged()
    );

    readonly totalTaxt$ = this.currentCartItems$.pipe(
        map(items =>
            items?.reduce((sum, item: any) => {

                const thanhTien =
                    item.tinhChat == 1
                        ? (item.THANH_TIEN - (item.TIEN_GGIA != null ? item?.TIEN_GGIA : (item?.TIEN_GIAMGIA != null ? item?.TIEN_GIAMGIA : 0)))
                        : item.tinhChat == 3
                            ? -item.THANH_TIEN
                            : 0;

                return sum + thanhTien * (this.convertThueVat(item.THUE_VAT) / 100);
            }, 0)
        ),

        distinctUntilChanged()
    );

    private convertThueVat(thueVat: string) {
        switch (thueVat) {
            case '0%':
                return 0
            case '5%':
                return 5
            case '8%':
                return 8
            case '10%':
                return 10
            case 'KCT':
                return 0
            case 'KKKNT':
                return 0
            default:
                return 0
        }

    }

    readonly totalSaleAmount$ = this.currentCartItems$.pipe(
        map(items => items?.reduce((sum, item: any) => sum + (item?.tinhChat == 4 || item?.tinhChat == 6 || item?.tinhChat == 2 || item?.tinhChat == 3 ? 0 : item.NOT_THUE20 == true ? 0 : ((item.THANH_TIEN != 0 ? (item.THANH_TIEN * (item?.THUE_VAT != null ? this.convertVatToNumber(item.THUE_VAT) : item?.Category?.VAT88)) / 100 : (item.quantity * item.DON_GIA * item?.THUE_VAT != null ? this.convertVatToNumber(item.THUE_VAT) : item?.Category?.VAT88) / 100))), 0) ?? 0),
        distinctUntilChanged()
    );


    readonly getCurrentCartWithoutNote$ = this.getCurrentCart$.pipe(
        map((cart: any) => ({
            ...cart,
            items: (cart?.items || []).map(({ note, ...rest }: any) => rest)
        })),
        distinctUntilChanged((prev, curr) => isEqual(prev, curr))
    );

    private convertVatToNumber(input: string) {
        switch (input) {
            case '0%':
                return 0;
            case '1%':
                return 1;
            case '2%':
                return 2;
            case '3%':
                return 3;
            case '4%':
                return 4;
            case 'KCT':
                return 0;
            case '5%':
                return 5;
            case '8%':
                return 8;
            case '10%':
                return 10;
            case 'KKKNT':
                return 0;
            default:
                return 0;
        }
    }

    //search area
    readonly completing$ = this.select((state) => state.completing);
    readonly suggestions$ = this.select((state) => state.suggesions);
    readonly suggestionsTonKho$ = this.select((state) => state.suggestionsTonKho);
    readonly searchParams$ = this.select((state) => state.searchParam);
    readonly selectedIndex$ = this.select((state) => state.selectedIndex);
    readonly type$ = this.select((state) => state.type);
    readonly isDropdownCustomerSearch$ = this.select((state) => state.isDropdownSearchCustomer);
    readonly isDropdownProductSearch$ = this.select((state) => state.isDropdownSearchProduct);

    readonly customerReady$ = this.select((state) => state.suggestionsReady);
    readonly productReady$ = this.select((state) => state.suggestionsProductReady);
    readonly isSetTemplateDefault$ = this.select((state) => state.isSetTemplateDefault);
    readonly getTienKhachTra$ = this.select((state) => state.tienKhachTra);
    readonly getCustomer$ = this.select(this.getCurrentCart$, (cart) => {
        this.getCurrentCart();
        return cart?.customer || {};
    });
    // readonly getCustomer$ = this.select(() => {
    //     // Gọi hàm lấy cart mới
    //     this.getCurrentCart();

    //     // Trả về dữ liệu customer từ state
    //     const cart = this.state().currentCart;
    //     return cart?.customer || {};
    // });
    readonly getExtraCustomer$ = this.select(this.getCurrentCart$, (cart) => {
        return cart?.extraCustomer || {};
    });
    readonly getCustomerInMobile$ = this.select(state => state.customerMobile);
    readonly getExtraCustomerInMobile$ = this.select(state => state.extraCustomerMobile);

    //order
    readonly getDoneOrder$ = this.select((state) => state.doneOrder);
    readonly getAllProducts$ = this.select((state) => state.products);
    readonly getAllProductsTonKho$ = this.select((state) => state.suggestionsProductTonKhoReady);
    readonly isEndGetAllProductRecords$ = this.select((state) => state.isEndGetAllProductRecords);
    readonly getIdEditProductName$ = this.select((state) => state.idEditProductName);
    readonly getJobIdBill$ = this.select((state) => state.jobIdBill);
    readonly getIsTonKho$ = this.select((state) => state.isTonKho);
    readonly getIsErrorIntrust$ = this.select((state) => state.isErrorIntrust);

    readonly setIsTonKhoCheckbox = this.updater((state, data: any) => {
        this.patchState({ isTonKho: data })
        return { ...state, isTonKho: data };
    });

    readonly getCartsList = this.updater((state) => {
        const saleTabs = CusStorageManager.getFromLocalStorage(`${this.saleTabs}`) ? JSON.parse(CusStorageManager.getFromLocalStorage(`${this.saleTabs}`)!) : [];

        return { ...state, carts: saleTabs };
    });

    readonly setProductReady = this.updater((state) => {
        this.patchState({ suggestionsProductReady: [], isEndGetAllProductRecords: true })
        return { ...state, suggestionsProductReady: [], isEndGetAllProductRecords: true };
    });
    readonly setProductTonKho = this.updater((state) => {
        this.patchState({ suggestionsProductTonKhoReady: [], isEndGetAllProductTonKhoRecords: true })
        return { ...state, suggestionsProductTonKhoReady: [], isEndGetAllProductTonKhoRecords: true };
    });
    readonly setProducts = this.updater((state) => {
        this.patchState({ products: [], suggestionsProductReady: [], isEndGetAllProductRecords: true })
        return { ...state, products: [], suggestionsProductReady: [], isEndGetAllProductRecords: true };
    });
    readonly setProductsTonKho = this.updater((state) => {
        this.patchState({ productsTonKho: [], suggestionsProductTonKhoReady: [], isEndGetAllProductTonKhoRecords: true })
        return { ...state, productsTonKho: [], suggestionsProductTonKhoReady: [], isEndGetAllProductTonKhoRecords: true };
    });
    readonly setCustomerMobileExtra = this.updater((state) => {
        this.patchState({ customerMobile: "", extraCustomerMobile: "" })
        return { ...state, customerMobile: "", extraCustomerMobile: "" };
    });

    private selectedDefaultTab(dataTabs: any) {
        var currentSaleTab = CusStorageManager.getFromLocalStorage(`${this.saleActive}`);

        if (dataTabs?.length > 0) {
            for (let i = 0; i < dataTabs.length; i++) {
                const element = dataTabs[i];
                if (currentSaleTab != "" && element.uuId.includes(JSON.parse(currentSaleTab!))) {
                    this.selectTab(element);
                    return;
                }
            }
        }

        this.selectTab(dataTabs[0]);

        CusStorageManager.saveToLocalStorage(`${this.saleActive}`, dataTabs[0]?.uuId);
    }

    //hàm xử lý call api to get the  temp order then tạo mảng cart rồi append vào trong carts á
    public getTempOrder() {


        const orderRequest: SearchOrderRequest = {
            PageNumber: 1,
            PageSize: 500,
            Keyword: "",
            SortBy: "",
            SortDir: "",
            Status: "",
            fromDate: "",
            toDate: "",
            year: new Date().getFullYear(),
            month: 0,
            OrderStatus: "0",
            accountId: "",
            FilterByType: "TEN_KH",
            isTemp: true,
            IsProductAndCustomer: true,
            IsCreateModule: true
        }

        const request: any = {
            req: orderRequest,
            callBack: (data: any) => this.listOrderTemp(data)
        }
        this.orderStore.getOrderListTemp(request);
    }


    listOrderTemp(orders: any) {
        this.loadingService.show()

        if (orders?.length > 0) {

            var tempCarts = orders.map((order: any) => ({
                ngayHd: order?.NGAY,
                uuId: order.SHOP_ID || this.generateUuid(),
                items: this.mapProducts(order?.Products) || [],
                type: '1',
                totalItems: order?.Products?.length || 0,
                code: order?.SO_DONHANG || 'Đơn nháp',
                pttt: order?.TIEN_MAT != 0 ? '4' : (order?.TIEN_CARD != 0 ? '5' : '1'),
                note: order?.GHI_CHU || '',
                ck: '0',
                shop_id: order.SHOP_ID || '',
                ts: order?.TILE_VAT || '0',
                isSaleTwentyPercent: order?.GIAM_VAT,
                taxSaleAmount: order?.THUE_VAT || 0,
                invoiceType: order?.TRANGTHAI_HD == 3 ? "TT" : (order?.TRANGTHAI_HD == 4 ? "DC" : "ROOT"),
                rootInvoiceId: order.ID_REC || "",
                rootInvoice: order?.ID_REC != "" || order?.ID_REC != null ? { KY_HIEU: order?.KIHIEU_THAYTHE, SO_HD: order?.SOHD_THAYTHE, MAUFULLHD: order?.MAUFULLHD, NGAY: order?.NGAYHD_THAYTHE } : null,
                TONGTIEN: order?.TONG_TIEN || 0,
                customer: order?.Customer || {},
                extraCustomer: this.mapToExtraCustomer(order) || {},
                isShowQrcode: false
            }));



            // Lấy danh sách cart hiện tại từ LocalStorage
            const existingCarts = CusStorageManager.getFromLocalStorage(`${this.saleTabs}`) ? JSON.parse(CusStorageManager.getFromLocalStorage(`${this.saleTabs}`)!) : [];

            //THỰC HIỆN XÓA CÁC CART CÓ CODE CHỨA DH
            const filteredExistingCarts = existingCarts.filter((cart: CreateOrderModel) => cart.code.includes('Đơn nháp') || cart?.shop_id == null);

            // Kết hợp danh sách cart hiện tại với danh sách cart tạm mới lấy được
            const finalCarts = [...filteredExistingCarts, ...tempCarts];
            this.orderData(finalCarts);


            // Lưu danh sách cart đã được cập nhật trở lại LocalStorage
            CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, finalCarts);

            this.getCurrentCart();
            // // Cập nhật state với danh sách cart mới
            this.patchState({ carts: finalCarts, idEditProductName: "" });
            this.selectedDefaultTab(finalCarts);

        } else {

            const existingCarts = CusStorageManager.getFromLocalStorage(`${this.saleTabs}`) ? JSON.parse(CusStorageManager.getFromLocalStorage(`${this.saleTabs}`)!) : [];

            //THỰC HIỆN XÓA CÁC CART CÓ CODE CHỨA DH
            const filteredExistingCarts = existingCarts.filter((cart: CreateOrderModel) => cart.code.includes('Đơn nháp') || cart?.shop_id == null);

            const finalCarts = [...filteredExistingCarts];

            if (finalCarts.length <= 0) {

                this.patchState({ carts: [] })

                this.initialData(true);

                this.getCartsList();

                this.getCurrentCart();

            } else {

                // Lưu danh sách cart đã được cập nhật trở lại LocalStorage
                CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, finalCarts);

                this.getCurrentCart();

                this.selectedDefaultTab(finalCarts);

                // // Cập nhật state với danh sách cart mới
                this.patchState({ carts: finalCarts, idEditProductName: "" });
            }


            this.loadingService.hide()

        }
        this.loadingService.hide()

    }

    orderData(data: any) {
        function parseCodeNumber(code: any) {
            if (!code) return 0;
            const parts = code.split("_");
            return parseInt(parts[1], 10) || 0;
        }

        data.sort((a: any, b: any) => {
            const dA = new Date(a.ngayHd);
            const dB = new Date(b.ngayHd);

            if (dA > dB) return -1;
            if (dA < dB) return 1;

            return parseCodeNumber(b.code) - parseCodeNumber(a.code);
        });

    }

    mapToExtraCustomer(order: any) {

        return {
            TEN_VT: order.TEN_VT,
            TEL: order.TEL,
            DIA_CHI: order.DIA_CHI,
            SO_CCCD: order.SO_CCCD,
            DAI_DIEN: order.DAI_DIEN,
            EMAIL: order.EMAIL,
            DIA_CHI_NHAN: order.DIA_CHI_NHAN,
            MST: order.MST
        };
    }

    mapToExtraCustomerModel(cus: any) {
        return {
            TEN_VT: cus.TEN_VT,
            TEL: cus.TEL,
            DIA_CHI: cus.DIACHI,
            SO_CCCD: cus.SO_CMT,
            DAI_DIEN: cus.LIENHE,
            EMAIL: cus.EMAIL,
            DIA_CHI_NHAN: cus.DIACHI,
            MST: cus.MST
        };
    }

    mapProducts(items: any[]): any[] {
        const _this = this;
        function getImage(item: any) {
            const tenData = _this.authService.getTenDataFromToken();
            const nhom = item?.NHOMPRODUCT || '';
            const maVt = item?.MA || '';
            const path = `${uploadPathServer}${tenData}/ANH_DOANHTHU/${new Date().getFullYear().toString()}/${nhom}${maVt}.png?ts=${new Date().getTime()}`;
            return path;
        }

        const data = items.map(item => ({
            NHOM: item.NHOMPRODUCT,
            MA_VT: item.MA,
            TEN_VT: item.TEN,
            DV_TINH: item.DV_TINH,
            DON_GIA: item.DON_GIA,
            SO_LUONG: item.SO_LUONG,
            THANH_TIEN: item.THANH_TIEN,
            ID: item.ID_PRODUCT,
            TINH_CHAT: item.TINH_CHAT,
            THUE_VAT: item.TILETHUE,
            TIEN_GGIA: item?.PTIEN_GGIA,
            TILE_GGIA: item?.PTILE_GGIA,
            HANGHOA_DICHVU: item?.HANGHOA_DICHVUSP,
            DVT_QUYDOI: item?.DVT_QUYDOI,
            TILE_QUYDOI: item?.TILE_QUYDOI,
            PHEP_TINH: item?.PHEP_TINH,
            SO_LUONG_QD: item?.SO_LUONG_QD,
            TEN_DV_TINH_QD: item?.TEN_DV_TINH_QD,
            DMDVTinhs: this.mapDvtinh(item?.DMDVTinhs) ?? [],
            NOT_THUE20: item.NOT_THUE20,
            quantity: item.SO_LUONG || 1,
            IMAGE: getImage(item),
            isShowNote: false,
            note: '',
            tinhChat: item.TINH_CHAT,
            Category: {
                ...item.Category,
                ID: item.Category?.CATEGORY_ID,
            },
            UUID: this.generateUuid()
        }));
        return data.length > 0 ? data.reverse() : [];
    }

    mapDvtinh(items: any) {
        const data = items.map((item: any) => ({
            ...item,
            GIA: item?.DON_GIA
        }));
        return data?.length > 0 ? data : []
    }

    readonly selectTab = this.updater((state, cartInput: any) => {

        const selectedCart = state.carts.find(cart => cart.uuId === cartInput?.uuId) || null;

        //lưu lại id của active cart
        if (cartInput?.uuId != "" || cartInput?.uuId != undefined) {
            CusStorageManager.saveToLocalStorage(`${this.saleActive}`, cartInput?.uuId);
        }

        return {
            ...state,
            carts: state.carts.map(cart => ({
                ...cart,
            })),
            currentCart: selectedCart,
            isDropdownSearchCustomer: false,
            isDropdownSearchProduct: false
        };
    });

    readonly closeTab = this.updater((state, cartInput: any) => {
        let selectedCart = null;
        const updatedCarts = state.carts.filter(cart => cart.uuId !== cartInput.uuId);

        const isCurrentActive = state.currentCart?.uuId === cartInput.uuId;

        if (isCurrentActive) {
            let currentIndex = state.carts.findIndex(item => item.uuId === cartInput.uuId);

            // Nếu cart bị xóa là cart cuối cùng thì chọn cart trước đó
            if (currentIndex === state.carts.length - 1) {
                currentIndex = currentIndex - 1;
            }

            selectedCart = updatedCarts[currentIndex] || null;
        } else {
            // Nếu cart bị xóa không phải cart active thì giữ nguyên currentCart
            selectedCart = state.currentCart;
        }

        // Lưu updated carts vào LocalStorage
        CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, updatedCarts);

        // Chỉ lưu `${this.saleActive}` nếu có selectedCart, nếu không thì xóa nó
        if (selectedCart) {
            CusStorageManager.saveToLocalStorage(`${this.saleActive}`, selectedCart.uuId);
        }

        if (updatedCarts.length <= 0) {

            this.initialData(true);
            this.getCartsList();
            this.getCurrentCart();
        }
        return { ...state, carts: updatedCarts, currentCart: selectedCart };
    });

    readonly addTab = this.updater((state) => {
        // Lấy danh sách các số hiện tại
        const existingNumbers = state.carts.map(cart => parseInt(cart.code.replace('Đơn nháp ', ''), 10));

        // Tìm số nhỏ nhất đã bị xóa
        let newNumber = 1;
        while (existingNumbers.includes(newNumber)) {
            newNumber++;
        }

        // Tạo hóa đơn mới với số được gán lại
        const newTab: CreateOrderModel = {
            uuId: this.generateUuid(),
            items: [],
            type: '1',
            totalItems: 0,
            code: `Đơn nháp ${newNumber}`,
            pttt: '4',
            note: '',
            ck: '0',
            ts: '0',
            isSaleTwentyPercent: false,
            taxSaleAmount: 0,
            invoiceType: "ROOT",
            rootInvoiceId: ""
        };


        const updatedCarts = [...state.carts, newTab];
        CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, updatedCarts);
        CusStorageManager.saveToLocalStorage(`${this.saleActive}`, newTab.uuId)

        return { ...state, carts: updatedCarts, currentCart: newTab };
    });

    readonly isOverflowView = this.updater((state) => {
        const tabsList = $(".nav-inner");
        const tabWidth = this.setWidthForTabs();

        let result = false;

        // Get the scrollWidth and clientWidth of the container
        const scrollWidth = tabsList[0]?.scrollWidth;  // Total content width including overflow
        // const clientWidth = tabsList[0].clientWidth;  // Visible width of the container
        // console.log(clientWidth, 'client width')

        // Check if the scrollWidth is greater than the clientWidth (i.e., overflow exists)
        if (scrollWidth > tabWidth) {
            result = true;
        } else {
            result = false;
        }

        return { ...state, isOverflowTabs: result };
    });

    setWidthForTabs(): number {
        const leftTab = $(".header-left");
        const searchButton = $(".col-left-control");
        const tabsList = $(".nav-inner");

        // Lấy chiều rộng tổng của khối trái
        const leftTabWidth = leftTab.outerWidth();

        // Lấy chiều rộng của nút search
        const searchButtonWidth = searchButton.outerWidth();

        // Tính phần còn lại cho tabs
        const tabsWidth = leftTabWidth - searchButtonWidth - 454;

        // Gán max-width cho .nav-inner
        tabsList.css("max-width", tabsWidth + "px");

        return tabsWidth;
    }

    readonly dataCreateOrderVm$ = this.select(
        this.cartsList$,
        this.getCreateOrderLoading$,
        this.getCurrentCart$,
        this.getProducts$,
        this.getIsOverflowTab$,
        this.getIdEditProductName$,
        (cartList: any, getCreateOrderLoading: any, getCurrentCart: any, getProducts: any, getIsOverflowTab: any, getIdEditProductName: any) => ({
            cartList,
            getCreateOrderLoading,
            getCurrentCart,
            getProducts,
            getIsOverflowTab,
            getIdEditProductName
        })
    );

    readonly getCurrentCart = this.updater((state) => {
        const currentCartId = this.getCurrentIdInvoice();

        const foundCart = currentCartId
            ? state.carts.find(it => it.uuId === currentCartId) || null
            : null;

        return { ...state, currentCart: foundCart };
    });

    readonly setType = this.updater((state, { type, isDropdown }: { type: any, isDropdown: boolean }) => {
        if (type == 'customer-all') {
            return { ...state, type: type, isDropdownSearchCustomer: isDropdown, isDropdownSearchProduct: false };
        } else if (type == 'product-all') {
            return { ...state, type: type, isDropdownSearchProduct: isDropdown, isDropdownSearchCustomer: false };
        } else {
            return { ...state, type: type }
        }
    });

    readonly resetOrderCheck = this.updater((state) => {

        return { ...state, doneOrder: false };
    });

    private generateUuid(): string {
        return 'xxxx-xxxx-xxxx-xxxx'.replace(/[x]/g, () =>
            ((Math.random() * 16) | 0).toString(16)
        );
    }

    public initialData(isClear: boolean = false) {
        if (isClear) {
            CusStorageManager.removeFromLocalStorage(`${this.saleTabs}`);
            CusStorageManager.removeFromLocalStorage(`${this.saleActive}`);
        }
        //tạo data
        const data = [
            {
                "uuId": "WNec61317c-26fc-4750-8323-5c79543d1ae7",
                "items": [
                ],
                "type": 1,
                "totalItems": 0,
                "code": "Đơn nháp 1",
                "pttt": '4',
                "note": '',
                "ck": '0',
                "ts": '0',
                "shop_id": "",
                "isSaleTwentyPercent": false,
                "taxSaleAmount": 0,
                "invoiceType": "ROOT",
                "rootInvoiceId": ""
            }
        ]
        //kiểm tra xem cs chưa
        const isExist = CusStorageManager.getFromLocalStorage(`${this.saleTabs}`);

        //chưa ms set to localstorage
        if (!isExist) {
            CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, data);
            CusStorageManager.saveToLocalStorage(`${this.saleActive}`, 'WNec61317c-26fc-4750-8323-5c79543d1ae7');
            //thực hiện set current active

            this.selectTab(data[0]);
        }

    }

    readonly searchProduct = this.effect((param$: Observable<SearchProductRequest>) =>
        param$.pipe(
            tap(() => this.patchState({ isLoading: true })),
            //dùng giống reduce giữ cái cũ ms nhất và lấy cái ms để  có sự so sánh scan
            withLatestFrom(this.select(state => ({
                keyword: state.searchParam['product'] == undefined ? "" : state.searchParam['product'],
                suggestionsReady: state.suggesions,
                hasMore: state.hasMore
            }))),
            //khong goi api néu hasmore là false
            //bộ lọc
            filter(([param, state]) => {

                const isSameKeyword = param.Keyword.trim() == state.keyword.trim();
                // if (isSameKeyword == true) {
                //     return false;
                // }
                const hasMore = !isSameKeyword ? true : state.hasMore;

                return hasMore;
            }),
            switchMap(([param, state]) =>
                this.productService.searchProduct(param).pipe(
                    map((response: ApiResponse<any>) => {


                        let result = response.Data;
                        let items = result.Data;
                        // let totalPages = Math.ceil(response.Data.TotalRecords / response.Data.PageSize);
                        // const hasMore = totalPages == param.pageNumber ? false : true;
                        const hasMore = result.Data.length <= 0 ? false : true;


                        const isSameKeyword = param.Keyword.trim() === state.keyword.trim();
                        const previousData = isSameKeyword ? state.suggestionsReady.Data : [];


                        return { param, items, previousData, hasMore };
                    }),
                    //hủy request cũ và tạo cái ms dùng call api và điều quan trọng là kết quả luôn ms nhất phù hợp 
                    switchMap(({ param, items, previousData, hasMore }) =>
                        this.getCurrentCart$.pipe(
                            take(1),
                            map(cart => {
                                const updatedItems = items.map((product: any) => {
                                    const isInCart = cart.items?.some((item: any) => item.ID === product.ID);
                                    return { ...product, isSelectedOnCart: isInCart };
                                });

                                return {
                                    finalItems: [...previousData, ...updatedItems],
                                    param,
                                    hasMore
                                };
                            })
                        )
                    ),
                    tap(async ({ finalItems, hasMore }) => {
                        const isComplete = true;
                        var data = await this.productStore.handleData(finalItems);

                        this.patchState({
                            completing: isComplete,
                            searchParam: { 'product': param.Keyword },
                            suggesions: { Data: data },
                            type: 'product',
                            isDropdownSearchProduct: false,
                            isDropdownSearchCustomer: false,
                            hasMore: hasMore,
                            isLoading: false
                        });
                    }),
                    catchError(error => {
                        // console.log(error);
                        return EMPTY;
                    })
                )
            )
        )
    );
    readonly searchProductTonKho = this.effect((param$: Observable<SearchProductRequest>) =>
        param$.pipe(
            tap(() => this.patchState({ isLoading: true, hasMoreTonKho: false })),
            //dùng giống reduce giữ cái cũ ms nhất và lấy cái ms để  có sự so sánh scan
            withLatestFrom(this.select(state => ({
                keyword: state.searchParam['product'] == undefined ? "" : state.searchParam['product'],
                suggestionsProductTonKhoReady: state.suggestionsTonKho,
                hasMoreTonKho: state.hasMoreTonKho
            }))),
            //bộ lọc
            filter(([param, state]) => {

                const isSameKeyword = param.Keyword.trim() == state.keyword.trim();
                // if (isSameKeyword == true) {
                //     return false;

                // }

                const hasMore = !isSameKeyword ? true : state.hasMoreTonKho;

                return hasMore;
            }),
            switchMap(([param, state]) =>
                this.productService.getListProductsTonKho(param).pipe(
                    map((response: ApiResponse<any>) => {

                        let result = response.Data;
                        let items = result.Data;
                        // let totalPages = Math.ceil(response.Data.TotalRecords / response.Data.PageSize);
                        // const hasMore = totalPages == param.pageNumber ? false : true;
                        const hasMore = result.Data.length <= 0 ? false : true;


                        const isSameKeyword = param.Keyword.trim() === state.keyword.trim();
                        const previousData = isSameKeyword ? state.suggestionsProductTonKhoReady.Data : [];
                        // var previousData:any = [];


                        return { param, items, previousData, hasMore };
                    }),
                    //hủy request cũ và tạo cái ms dùng call api và điều quan trọng là kết quả luôn ms nhất phù hợp 
                    switchMap(({ param, items, previousData, hasMore }) =>
                        this.getCurrentCart$.pipe(
                            take(1),
                            map(cart => {

                                const updatedItems = items.map((product: any) => {
                                    const isInCart = cart.items?.some((item: any) => item.ID === product.ID);
                                    return { ...product, isSelectedOnCart: isInCart };
                                });

                                return {
                                    finalItems: [...previousData, ...updatedItems],
                                    param,
                                    hasMore
                                };
                            })
                        )
                    ),
                    tap(async ({ finalItems, hasMore }) => {
                        const isComplete = true;
                        var data = await this.productStore.handleData(finalItems);

                        this.patchState({
                            completing: isComplete,
                            searchParam: { 'product': param.Keyword },
                            suggestionsTonKho: { Data: data },
                            type: 'product',
                            isDropdownSearchProduct: false,
                            isDropdownSearchCustomer: false,
                            hasMoreTonKho: hasMore,
                            isLoading: false
                        });
                    }),
                    catchError(error => {
                        return EMPTY;
                    })
                )
            )
        )
    );

    // search areas
    // readonly searchProduct = this.effect((param$: Observable<SearchProductRequest>) => param$.pipe(
    //     tap(() => this.patchState({ completing: false })),

    //     switchMap((param) => this.productService.searchProduct(param).pipe(
    //         tapResponse((response: ApiResponse<any>) => {
    //             let result = response.Data;
    //             let items = [];

    //             // const isComplete = param.keyword != '' ? true : false;
    //             const isComplete = true;
    //             const keyword = param.keyword;

    //             //thực hiện kiểm tra cart ở client xem có sản phẩm gì khum 
    //             this.getCurrentCart$.subscribe(cart => {
    //                 if (cart?.items.length > 0) {
    //                     items = result.Data.map((product: any) => {
    //                         const isInCart = cart.items.some((item: any) => item.ID == product.ID);
    //                         return {
    //                             ...product,
    //                             isSelectedOnCart: isInCart
    //                         }
    //                     });
    //                     result.Data = items;
    //                 }
    //             });

    //             this.patchState({ completing: isComplete, searchParam: { 'product': keyword }, suggesions: result, type: 'product', isDropdownSearchProduct: false, isDropdownSearchCustomer: false });
    //         }, error => {
    //             console.log(error);
    //         })
    //     ))
    // ));

    readonly getAllProducts = this.effect((param$: Observable<SearchProductRequest>) => param$.pipe(
        tap(() => this.patchState({ isLoading: true })),
        withLatestFrom(this.select(state => ({
            isEndGetAllProductRecords: state.isEndGetAllProductRecords
        }))),
        switchMap(([param, state]) =>
            //to convert promise to observerble
            from(
                this.cacheService.getCacheWithTTL(
                    `products_page_${param.PageNumber}`,
                    timeToLiveCache
                )).pipe(
                    map((product) => ({
                        param,
                        state,
                        product,
                    }))
                )
        ),
        switchMap(({ param, state, product }) => {


            if (product?.length > 0) {

                this.setState((state) => ({
                    ...state,
                    products: [...state.products, ...product], // append data mới
                    suggestionsProductReady: [...(state.suggestionsProductReady || []), ...product],
                    type: 'product-all',
                    isLoading: false
                }));

                return EMPTY;
            }

            return of({ param, state });
        }),
        filter(({ param, state }) => {

            return state.isEndGetAllProductRecords;
        }),
        switchMap(({ param, state }) => this.productService.searchProduct(param).pipe(
            tapResponse(async (response: ApiResponse<any>) => {
                // this.patchState({ products: response.Data.Data, suggestionsProductReady: response.Data.Data, type: 'product-all' });
                const key = `products_page_${param.PageNumber}`;

                //patchState nó sẽ ghi đề mảng cũ á
                const data = response?.Data?.Data;
                // if (param.PageNumber == 1) {
                //     this.patchState({ suggestionsProductReady: [] });
                // }

                let totalPages = Math.ceil(response.Data.TotalRecords / response.Data.PageSize);
                const hasMore = totalPages == param.PageNumber || param.PageNumber > totalPages ? false : true;
                var handleData = await this.productStore.handleData(response?.Data?.Data);

                if (handleData?.length > 0) {
                    await this.cacheService.setCache(key, handleData);
                }


                this.setState((state) => ({
                    ...state,
                    isEndGetAllProductRecords: hasMore,
                    products: [...state.products, ...handleData], // append data mới
                    suggestionsProductReady: [...(state.suggestionsProductReady || []), ...handleData],
                    type: 'product-all',
                    isLoading: false
                }));
            }, error => {
                // console.log(error);
            })
        ))
    ));

    readonly getAllProductsNoCache = this.effect(
        (param$: Observable<SearchProductRequest>) =>
            param$.pipe(
                tap(() => this.patchState({ isLoading: true })),
                withLatestFrom(
                    this.select(state => ({
                        isEndGetAllProductRecords: state.isEndGetAllProductRecords
                    }))
                ),
                filter(([param, state]) => state.isEndGetAllProductRecords),
                switchMap(([param, state]) =>
                    this.productService.searchProduct(param).pipe(
                        tapResponse(
                            async (response: ApiResponse<any>) => {
                                // Nếu page đầu tiên thì reset array
                                let totalPages = Math.ceil(response.Data.TotalRecords / response.Data.PageSize);
                                const hasMore = totalPages == param.PageNumber || param.PageNumber > totalPages ? false : true;
                                var handleData = await this.productStore.handleData(response?.Data?.Data);


                                this.setState((state) => ({
                                    ...state,
                                    isEndGetAllProductRecords: hasMore,
                                    products: [...state.products, ...handleData], // append data mới
                                    suggestionsProductReady: [...(state.suggestionsProductReady || []), ...handleData],
                                    type: 'product-all',
                                    isLoading: false
                                }));
                            },
                            error => {
                                console.error(error);
                                this.patchState({ isLoading: false });
                            }
                        )
                    )
                )
            )
    );


    readonly getAllProductsCache = this.effect((param$: Observable<SearchProductRequest>) => param$.pipe(
        tap(() => this.patchState({ isLoading: true })),

        withLatestFrom(this.select(state => ({
            state
        }))),

        switchMap(([param, state]) =>
            //to convert promise to observerble
            from(
                this.cacheService.getCacheWithTTL(
                    `products`,
                    timeToLiveCache
                )).pipe(
                    map((products) => ({
                        param,
                        state,
                        products,
                    }))
                )
        ),
        switchMap(({ param, state, products }) => {
            if (products?.length > 0) {

                return EMPTY;
            }

            return of({ param, state });
        }),
        //filter(()) => {

        // }),
        switchMap(({ param, state }) => this.productService.searchProduct(param).pipe(
            tapResponse(async (response: ApiResponse<any>) => {
                const key = `products`;

                //patchState nó sẽ ghi đề mảng cũ á
                const data = response?.Data?.Data;
                var handleData = await this.productStore.handleData(response?.Data?.Data);

                if (handleData?.length > 0) {
                    await this.cacheService.setCache(key, data);
                }
            }, error => {
                // console.log(error);
            })
        ))
    ));

    // readonly getAllProductsCacheOptimize = this.effect(
    //     (param$: Observable<SearchProductRequest>) =>
    //         param$.pipe(
    //             tap(() => this.patchState({ isLoading: true })),
    //             switchMap((param) =>
    //                 from(this.cacheService.getCacheWithTTL(`products`, timeToLiveCache)).pipe(
    //                     switchMap((cachedProducts) => {
    //                         if (cachedProducts?.length > 0) {
    //                             // Nếu có cache → trả về EMPTY
    //                             return EMPTY;
    //                         }

    //                         const pageSize = param.PageSize || 1500;

    //                         let allProducts: any[] = [];
    //                         let page = 1;

    //                         // Dùng expand để gọi API theo page cho đến khi không còn dữ liệu
    //                         return defer(() => from(this.productService.searchProduct(param))).pipe(
    //                             expand((response: ApiResponse<any>) => {
    //                                 const data = response?.Data?.Data || [];
    //                                 const totalRecords = response?.Data?.TotalRecords || 0;

    //                                 // Gộp dữ liệu vào allProducts
    //                                 allProducts = allProducts.concat(data);

    //                                 if (totalRecords > page * pageSize && data.length > 0) {
    //                                     page++;
    //                                     return this.productService.searchProduct(param);
    //                                 } else {
    //                                     return EMPTY; // Dừng vòng lặp
    //                                 }
    //                             }),
    //                             finalize(async () => {
    //                                 // Lưu toàn bộ dữ liệu vào cache
    //                                 if (allProducts.length > 0) {
    //                                     await this.cacheService.setCache(`products`, allProducts);
    //                                 }
    //                                 this.patchState({ isLoading: false });
    //                             })
    //                         );
    //                     })
    //                 )
    //             )
    //         )
    // );


    readonly getAllProductsTonKho = this.effect((param$: Observable<SearchProductRequest>) => param$.pipe(
        tap(() => this.patchState({ isLoading: true })),
        withLatestFrom(this.select(state => ({
            isEndGetAllProductTonKhoRecords: state.isEndGetAllProductTonKhoRecords
        }))),
        switchMap(([param, state]) =>
            //to convert promise to observerble
            from(
                this.cacheService.getCacheWithTTL(
                    `products_tonkho_page_${param.PageNumber}`,
                    3
                )).pipe(
                    map((product) => ({
                        param,
                        state,
                        product,
                    }))
                )
        ),
        switchMap(({ param, state, product }) => {
            if (product?.length > 0) {

                this.setState((state) => ({
                    ...state,
                    // productsTonKho: [...state.productsTonKho, ...handleData], // append data mới
                    suggestionsProductTonKhoReady: [...(state.suggestionsProductTonKhoReady || []), ...product],
                    type: 'product-all',
                    isLoading: false
                }));

                return EMPTY;
            }

            return of({ param, state });
        }),
        //bộ lọc
        filter(({ param, state }) => {
            return state.isEndGetAllProductTonKhoRecords;
        }),
        switchMap(({ param, state }) => this.productService.getListProductsTonKho(param).pipe(
            tapResponse(async (response: ApiResponse<any>) => {
                // this.patchState({ products: response.Data.Data, suggestionsProductReady: response.Data.Data, type: 'product-all' });
                //patchState nó sẽ ghi đề mảng cũ á
                const data = response?.Data?.Data;
                const key = `products_tonkho_page_${param.PageNumber}`;

                if (param.PageNumber == 1) {

                    this.patchState({ suggestionsProductTonKhoReady: [] });
                }

                let totalPages = Math.ceil(response.Data.TotalRecords / response.Data.PageSize);
                const hasMore = totalPages == param.PageNumber ? false : true;
                var handleData = await this.productStore.handleData(response?.Data?.Data);

                if (handleData?.length > 0) {
                    await this.cacheService.setCache(key, data);
                }

                this.setState((state) => ({
                    ...state,
                    isEndGetAllProductTonKhoRecords: hasMore,
                    // productsTonKho: [...state.productsTonKho, ...handleData], // append data mới
                    suggestionsProductTonKhoReady: [...(state.suggestionsProductTonKhoReady || []), ...handleData],
                    type: 'product-all',
                    isLoading: false
                }));
            }, error => {
                // console.log(error);
            })
        ))
    ));

    readonly getAllProductsTonKhoNoCache = this.effect((param$: Observable<SearchProductRequest>) => param$.pipe(
        tap(() => this.patchState({ isLoading: true })),
        withLatestFrom(this.select(state => ({
            isEndGetAllProductTonKhoRecords: state.isEndGetAllProductTonKhoRecords
        }))),

        filter(([param, state]) => {
            return state.isEndGetAllProductTonKhoRecords;
        }),
        switchMap(([param, state]) => this.productService.getListProductsTonKho(param).pipe(
            tapResponse(async (response: ApiResponse<any>) => {

                // if (param.PageNumber == 1) {
                //     this.patchState({ suggestionsProductTonKhoReady: [] });
                // }

                let totalPages = Math.ceil(response.Data.TotalRecords / response.Data.PageSize);
                const hasMore = totalPages == param.PageNumber || param.PageNumber > totalPages ? false : true;
                var handleData = await this.productStore.handleData(response?.Data?.Data);

                this.setState((state) => ({
                    ...state,
                    isEndGetAllProductTonKhoRecords: hasMore,
                    // productsTonKho: [...state.productsTonKho, ...handleData], // append data mới
                    suggestionsProductTonKhoReady: [...(state.suggestionsProductTonKhoReady || []), ...handleData],
                    type: 'product-all',
                    isLoading: false
                }));
            }, error => {
                // console.log(error);
            })
        ))
    ));

    readonly resetSearchField = this.updater((state: any) => {
        return { ...state, completing: false, searchParam: '', suggesions: [] }
    });

    readonly setSearchField = this.updater((state: any, isCompleting: boolean) => {
        return { ...state, completing: isCompleting, searchParam: '' }
    });

    readonly resetSearchFieldProduct = this.updater(
        (state: any, params: { type: string; isRemoveKeyWord: boolean }) => {
            const { type, isRemoveKeyWord } = params;

            if (!isRemoveKeyWord) {
                return {
                    ...state,
                    completing: false,
                    suggestions: [],
                };
            } else {
                return {
                    ...state,
                    completing: false,
                    searchParam: {
                        ...state.searchParam,
                        [type]: '',
                    },
                    suggestions: [],
                };
            }
        }
    );


    readonly searchCustomer = this.effect((param$: Observable<SearchCustomerRequest>) => param$.pipe(
        tap(() => this.patchState({ isLoading: true })),
        withLatestFrom(this.select(state => ({
            keyword: state.searchParam['customer'] == undefined ? "" : state.searchParam['customer'],
            suggesions: state.suggesions,
            hasMore: state.hasMore
        }))),
        //khong goi api néu hasmore là false
        //bộ lọc
        filter(([param, state]) => {
            const isSameKeyword = param.Keyword.trim() == state.keyword.trim();
            const hasMore = !isSameKeyword ? true : state.hasMore;
            return hasMore;
        }),
        switchMap(([param, state]) => this.customerServiceApi.searchCustomer(param).pipe(
            tapResponse((response: ApiResponse<any>) => {
                let result = response.Data.Data;

                const isComplete = param.Keyword != '' ? true : false;
                const keyword = param.Keyword;
                const hasMore = result.length <= 0 ? false : true;

                const isSameKeyword = keyword.trim() === state.keyword.trim();
                const previousData = isSameKeyword ? state.suggesions : [];

                const current = this.get();
                const newSearchParam = { ...current.searchParam };

                // Cập nhật lại một số field
                newSearchParam['customer'] = keyword;

                this.patchState({
                    hasMore: hasMore,
                    isLoading: false,
                    completing: isComplete,
                    searchParam: newSearchParam,
                    suggesions: [...previousData, ...result],
                    type: 'customer',
                    isDropdownSearchProduct: false,
                    isDropdownSearchCustomer: false
                });
            }, error => {
                // console.log(error);
            })
        ))
    ));


    readonly getAllCustomer = this.effect((param$: Observable<SearchCustomerRequest>) => param$.pipe(
        tap(() => this.patchState({ completing: false, isLoading: true })),
        withLatestFrom(this.select(state => ({
            isEndGetAllCustomerRecords: state.isEndGetAllCustomerRecords,
            suggestionsReady: state.suggestionsReady,
        }))),
        switchMap(([param, state]) =>
            //to convert promise to observerble
            from(
                this.cacheService.getCacheWithTTL(
                    `customers_page_${param.PageNumber}`,
                    2
                )).pipe(
                    map((cus) => ({
                        param,
                        state,
                        cus,
                    }))
                )
        ),
        switchMap(({ param, state, cus }) => {
            if (cus?.length > 0) {
                const data = [...(state.suggestionsReady || []), ...cus];
                // const uniqueArr = data.filter(
                //     (obj, index, self) => index === self.findIndex(o => o.ID === obj.ID)
                // );


                this.setState((state) => ({
                    ...state,
                    suggestionsReady: [...(state.suggestionsReady || []), ...cus],
                    type: 'customer-all',
                    completing: true,
                    isLoading: false
                }));
                return EMPTY;
            }
            return of({ param, state });
        }),
        filter(({ param, state }) => {

            return state.isEndGetAllCustomerRecords;
        }),
        switchMap(({ param, state }) => this.customerServiceApi.searchCustomer(param).pipe(
            tapResponse(async (response: ApiResponse<any>) => {

                let result = response.Data.Data;
                let totalPages = Math.ceil(response.Data.TotalRecords / response.Data.PageSize);

                const hasMore = totalPages == param.PageNumber || param.PageNumber > totalPages ? false : true;

                var key = `customers_page_${param.PageNumber}`;

                if (result?.length > 0) {
                    await this.cacheService.setCache(key, result);
                }

                this.setState((state) => ({
                    ...state,
                    isEndGetAllCustomerRecords: hasMore,
                    isLoading: false,
                    completing: true,
                    suggestionsReady: [...(state.suggestionsReady || []), ...result],
                    type: 'customer-all',
                }));

            }, error => {
                // console.log(error);
            })
        ))
    ));

    readonly setEndCustomerRecord = this.updater((state, isstatus: any) => {
        this.patchState({ isEndGetAllCustomerRecords: isstatus });
        return { ...state };
    })

    readonly deleteProduct = this.updater((state, product: any) => {
        //lấy hóa đơn hiện tại
        const currentCartId = this.getCurrentIdInvoice();

        //rồi tìm ds sản phẩm trong hóa đơn 
        const updatedCarts = state.carts.map((cart: any) => {
            if (cart.uuId === currentCartId) {
                const updatedItems = cart.items.filter((item: any) =>
                    !(item.UUID === product.UUID && item.tinhChat === product.tinhChat)
                );
                return {
                    ...cart,
                    items: updatedItems,
                    totalItems: updatedItems.length,
                };
            }
            return cart;
        });

        //rồi lưu lại
        CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, updatedCarts);
        return { ...state, carts: updatedCarts };
    });

    readonly resetCustomerData = this.updater((state) => {
        this.patchState({ suggestionsReady: [] })
        return { ...state, suggestionsReady: [] };
    })
    readonly setCustomers = this.updater((state) => {
        this.patchState({ suggesions: [], suggestionsReady: [], isEndGetAllCustomerRecords: true })
        return { ...state, suggestions: [], suggestionsReady: [], isEndGetAllCustomerRecords: true };
    });
    readonly dataSearchVm$ = this.select(
        this.completing$,
        this.suggestions$,
        this.searchParams$,
        this.selectedIndex$,
        this.type$,
        this.getCustomer$,
        this.getDoneOrder$,
        this.customerReady$,
        this.getIsLoading$,
        this.productReady$,
        this.isDropdownCustomerSearch$,
        this.isDropdownProductSearch$,
        this.getCustomerInMobile$,
        this.getExtraCustomer$,
        this.getExtraCustomerInMobile$,
        this.getLoadingBtn$,
        this.getAllProductsTonKho$,
        this.getIsTonKho$,
        this.suggestionsTonKho$,
        this.getIsErrorIntrust$,
        (completing: any, suggestions: any, searchParams: any, selectedIndex: any, type: any, getCustomer: any, getDoneOrder: any, suggestionsReady: any, isLoading: any, productsReady: any, isDropdownCustomerSearch: any, isDropdownProductSearch: any, getCustomerMobile: any, getExtraCustomer: any, getExtraCustomerMobile: any, loadingBtn: any, productAllTonKho: any, isCheckTonKho: any, suggestionsTonKho: any, getIsErrorIntrust: any) => ({
            completing,
            suggestions,
            searchParams,
            selectedIndex,
            type,
            getCustomer,
            getDoneOrder,
            suggestionsReady,
            isLoading,
            productsReady,
            isDropdownCustomerSearch,
            isDropdownProductSearch,
            getCustomerMobile,
            getExtraCustomer,
            getExtraCustomerMobile,
            loadingBtn,
            productAllTonKho,
            isCheckTonKho,
            suggestionsTonKho,
            getIsErrorIntrust
        })
    );

    checkTonKho(product: any, quantity: any, isQd: boolean = false) {
        if (product?.HANGHOA_DICHVU == false) {
            var tonKho = (isQd ? (product?.PHEP_TINH == null ? product?.SL_TON : ((product?.PHEP_TINH == "*") ? product?.SL_TON * product?.TILE_QUYDOI : (product?.SL_TON / product?.TILE_QUYDOI))) : product?.SL_TON)
            //vào storage đọc để tìm quantity của product hiện tại xem sao á
            var currentQuantity = isQd ? (product?.PHEP_TINH == null ? quantity + 1 : (product?.SO_LUONG_QD + 1)) : quantity + 1;

            var slTon = currentQuantity - tonKho > 0 ? true : false;

            if ((slTon == true || product?.SL_TON <= 0)) {
                this.toastr.error(`Mã hàng: ${(product?.MA_VT.includes('N') ? product?.MA_VT : product?.NHOM + product?.MA_VT)} - Tồn kho: ${product?.SL_TON} không đủ xuất.`);
                // this.patchState({ tonKhoItem: product?.SL_TON, isSaveTemp: false });
                return false;
            } else {

                return true;
            }
        } else {
            return true;
        }

    }

    readonly selectProductToTab = this.updater((state: any, { product, isTonKho }: { product: any, isTonKho: any }) => {
        const currentCartId = this.getCurrentIdInvoice();

        const updatedCarts = state.carts.map((cart: any) => {
            if (cart.uuId === currentCartId) {
                // Tìm xem sản phẩm đã có trong giỏ hàng chưa
                const existingIndex = cart.items.findIndex((item: any) => item.ID === product.ID && (item.tinhChat != 4 && item.tinhChat != 6));
                let updatedItems;

                const productSate = this.productStore.state();
                if (existingIndex > -1) {
                    // Nếu đã tồn tại -> tăng số lượng
                    updatedItems = cart.items.map((item: any, index: number) => {
                        if (index === existingIndex) {
                            if (isTonKho == true) {
                                if (!this.checkTonKho(product, item?.quantity, false)) {
                                    return item;
                                }

                                return {
                                    ...item,
                                    quantity: item.quantity + (product.quantity || 1),
                                    THANH_TIEN: item.DON_GIA * (item.quantity + (product.quantity || 1))
                                };

                            } else {

                                return {
                                    ...item,
                                    quantity: item.quantity + (product.quantity || 1),
                                    THANH_TIEN: item.DON_GIA * (item.quantity + (product.quantity || 1))
                                };
                            }
                        }
                        return item;
                    });
                } else {

                    if (isTonKho == true) {

                        if (!this.checkTonKho(product, 1, false)) {
                            updatedItems = [...cart.items];

                        } else {

                            updatedItems = [...cart.items, { ...product, UUID: this.generateUuid(), quantity: product.quantity || 1, isShowNote: false, note: "", tinhChat: 1, THANH_TIEN: product.DON_GIA * (product.quantity | 1) }];
                        }

                    } else {
                        updatedItems = [...cart.items, { ...product, UUID: this.generateUuid(), quantity: product.quantity || 1, isShowNote: false, note: "", tinhChat: 1, THANH_TIEN: product.DON_GIA * (product.quantity | 1) }];
                    }
                }


                return {
                    ...cart,
                    items: updatedItems,
                    totalItems: updatedItems.length,
                };
            }
            return cart;
        });

        CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, updatedCarts);
        if (isTonKho == true && product?.HANGHOA_DICHVU == false) {
            this.productStore.setFieldStore({ key: 'tonKhoItem', data: null });
            this.productStore.setFieldStore({ key: 'tonKhoItem', data: 1 });
            this.productStore.setFieldStore({ key: 'isSaveTemp', data: true });
        }
        return { ...state, carts: updatedCarts };
    }
    );

    readonly selectProductToTabManyPrice = this.updater((state: any, { product, isTonKho }: { product: any, isTonKho: any }) => {
        const currentCartId = this.getCurrentIdInvoice();

        const updatedCarts = state.carts.map((cart: any) => {
            if (cart.uuId === currentCartId) {
                // Tìm xem sản phẩm đã có trong giỏ hàng chưa
                let updatedItems;

                if (isTonKho == true) {

                    if (!this.checkTonKho(product, 1, false)) {
                        updatedItems = [...cart.items];

                    } else {

                        updatedItems = [...cart.items, { ...product, UUID: this.generateUuid(), quantity: product.quantity || 1, isShowNote: false, note: "", tinhChat: 1, THANH_TIEN: product.DON_GIA * (product.quantity | 1) }];
                    }

                } else {
                    updatedItems = [...cart.items, { ...product, UUID: this.generateUuid(), quantity: product.quantity || 1, isShowNote: false, note: "", tinhChat: 1, THANH_TIEN: product.DON_GIA * (product.quantity | 1) }];
                }


                return {
                    ...cart,
                    items: updatedItems,
                    totalItems: updatedItems.length,
                };
            }
            return cart;
        });

        CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, updatedCarts);
        if (isTonKho == true && product?.HANGHOA_DICHVU == false) {
            this.productStore.setFieldStore({ key: 'tonKhoItem', data: null });
            this.productStore.setFieldStore({ key: 'tonKhoItem', data: 1 });
            this.productStore.setFieldStore({ key: 'isSaveTemp', data: true });
        }
        return { ...state, carts: updatedCarts };
    }
    );

    readonly selectProductToTabQd = this.updater((state: any, { product, isTonKho }: { product: any, isTonKho: any }) => {
        // DVT_QUYDOI , TILE_QUYDOI ,PHEP_TINH ,TEN_DV_TINH_QD , SO_LUONG_QD;
        //dựa vào dvt tính mặc định để tìm ra item dvt qd nhé
        let currentItemDvt = null;
        for (let i = 0; i < product?.DMDVTinhs.length; i++) {
            const element = product?.DMDVTinhs[i];

            if (element?.TEN_QUYDOI == product?.DV_TINH) {
                currentItemDvt = element;
                break;
            }
        }


        //kiểm tra xem sản phẩm hiện tại trong giỏ cs dv_tinh gốc có bằng đơn vị tính khong 
        //nếu khác báo lỗi, nếu là 1 thì tăng số lượng lên thui

        const currentCartId = this.getCurrentIdInvoice();

        const updatedCarts = state.carts.map((cart: any) => {
            if (cart.uuId === currentCartId) {
                // Tìm xem sản phẩm đã có trong giỏ hàng chưa
                const existingIndex = cart.items.findIndex((item: any) => item.ID === product.ID && (item.tinhChat != 4 && item.tinhChat != 6));
                let updatedItems;
                const currentItem = cart.items.find((item: any) => item?.ID == product.ID);

                const isRootDvtQd = (product?.DV_TINH == currentItem?.TEN_DV_TINH_QD || currentItem?.TEN_DV_TINH_QD == null) ? true : false;

                if (existingIndex > -1) {
                    if (isRootDvtQd) {
                        // Nếu đã tồn tại -> tăng số lượng
                        updatedItems = cart.items.map((item: any, index: number) => {

                            if (index === existingIndex) {
                                if (isTonKho == true) {

                                    if (!this.checkTonKho(product, item?.quantity, true)) {
                                        return item;
                                    }


                                    return {
                                        ...item,
                                        quantity: item.quantity + (product.quantity || 1),
                                        THANH_TIEN: item.DON_GIA * (item.quantity + (product.quantity || 1)),
                                        SO_LUONG_QD: item.quantity + (product.quantity || 1)
                                    };
                                } else {
                                    return {
                                        ...item,
                                        quantity: item.quantity + (product.quantity || 1),
                                        THANH_TIEN: item.DON_GIA * (item.quantity + (product.quantity || 1)),
                                        SO_LUONG_QD: item.quantity + (product.quantity || 1)
                                    };
                                }
                            }
                            return item;
                        });
                    } else {
                        // alert('Sản phẩm đã chọn quy đổi')
                        this.toastr.error('Sản phẩm đã chọn đơn vị tính quy đổi');
                        updatedItems = [...cart.items];
                    }

                } else {
                    // Nếu chưa có -> thêm mới sản phẩm
                    if (isTonKho == true) {
                        if (!this.checkTonKho(product, 1, true)) {
                            updatedItems = [...cart.items];
                        }
                        else {
                            const item = {
                                ...product,
                                quantity: product.quantity || 1,
                                isShowNote: false,
                                note: "",
                                tinhChat: 1,
                                THANH_TIEN: product.DON_GIA * (product.quantity | 1),
                                DVT_QUYDOI: 'True',
                                TILE_QUYDOI: currentItemDvt?.HESO,
                                PHEP_TINH: currentItemDvt?.PHEP_TINH,
                                TEN_DV_TINH_QD: currentItemDvt?.TEN_QUYDOI,
                                SO_LUONG_QD: 1,
                                UUID: this.generateUuid(),
                            }

                            updatedItems = [...cart.items, item];
                        }
                    } else {
                        const item = {
                            ...product,
                            quantity: product.quantity || 1,
                            isShowNote: false,
                            note: "",
                            tinhChat: 1,
                            THANH_TIEN: product.DON_GIA * (product.quantity | 1),
                            DVT_QUYDOI: 'True',
                            TILE_QUYDOI: currentItemDvt?.HESO,
                            PHEP_TINH: currentItemDvt?.PHEP_TINH,
                            TEN_DV_TINH_QD: currentItemDvt?.TEN_QUYDOI,
                            SO_LUONG_QD: 1,
                            UUID: this.generateUuid(),
                        }
                        updatedItems = [...cart.items, item];
                    }
                }

                return {
                    ...cart,
                    items: updatedItems,
                    totalItems: updatedItems.length,
                };
            }
            return cart;
        });

        CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, updatedCarts);
        if (isTonKho == true && product?.HANGHOA_DICHVU == false) {
            this.productStore.setFieldStore({ key: 'tonKhoItem', data: null });
            this.productStore.setFieldStore({ key: 'tonKhoItem', data: 1 });
            this.productStore.setFieldStore({ key: 'isSaveTemp', data: true });
        }
        return { ...state, carts: updatedCarts };
    }
    );
    readonly selectProductToTabQdManyPrice = this.updater((state: any, { product, isTonKho }: { product: any, isTonKho: any }) => {
        // DVT_QUYDOI , TILE_QUYDOI ,PHEP_TINH ,TEN_DV_TINH_QD , SO_LUONG_QD;
        //dựa vào dvt tính mặc định để tìm ra item dvt qd nhé
        let currentItemDvt = null;
        for (let i = 0; i < product?.DMDVTinhs.length; i++) {
            const element = product?.DMDVTinhs[i];

            if (element?.TEN_QUYDOI == product?.DV_TINH) {
                currentItemDvt = element;
                break;
            }
        }


        //kiểm tra xem sản phẩm hiện tại trong giỏ cs dv_tinh gốc có bằng đơn vị tính khong 
        //nếu khác báo lỗi, nếu là 1 thì tăng số lượng lên thui

        const currentCartId = this.getCurrentIdInvoice();

        const updatedCarts = state.carts.map((cart: any) => {
            if (cart.uuId === currentCartId) {
                // Tìm xem sản phẩm đã có trong giỏ hàng chưa
                let updatedItems;

                // const isRootDvtQd = (product?.DV_TINH == currentItem?.TEN_DV_TINH_QD || currentItem?.TEN_DV_TINH_QD == null) ? true : false;

                if (isTonKho == true) {
                    if (!this.checkTonKho(product, 1, true)) {
                        updatedItems = [...cart.items];
                    }
                    else {
                        const item = {
                            ...product,
                            quantity: product.quantity || 1,
                            isShowNote: false,
                            note: "",
                            tinhChat: 1,
                            THANH_TIEN: product.DON_GIA * (product.quantity | 1),
                            DVT_QUYDOI: 'True',
                            TILE_QUYDOI: currentItemDvt?.HESO,
                            PHEP_TINH: currentItemDvt?.PHEP_TINH,
                            TEN_DV_TINH_QD: currentItemDvt?.TEN_QUYDOI,
                            SO_LUONG_QD: 1,
                            UUID: this.generateUuid(),
                        }

                        updatedItems = [...cart.items, item];
                    }
                } else {
                    const item = {
                        ...product,
                        quantity: product.quantity || 1,
                        isShowNote: false,
                        note: "",
                        tinhChat: 1,
                        THANH_TIEN: product.DON_GIA * (product.quantity | 1),
                        DVT_QUYDOI: 'True',
                        TILE_QUYDOI: currentItemDvt?.HESO,
                        PHEP_TINH: currentItemDvt?.PHEP_TINH,
                        TEN_DV_TINH_QD: currentItemDvt?.TEN_QUYDOI,
                        SO_LUONG_QD: 1,
                        UUID: this.generateUuid()
                    }
                    updatedItems = [...cart.items, item];
                }

                return {
                    ...cart,
                    items: updatedItems,
                    totalItems: updatedItems.length,
                };
            }
            return cart;
        });

        CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, updatedCarts);
        if (isTonKho == true && product?.HANGHOA_DICHVU == false) {
            this.productStore.setFieldStore({ key: 'tonKhoItem', data: null });
            this.productStore.setFieldStore({ key: 'tonKhoItem', data: 1 });
            this.productStore.setFieldStore({ key: 'isSaveTemp', data: true });
        }
        return { ...state, carts: updatedCarts };
    }
    );

    readonly showNote = this.updater((state: any, product: any) => {
        const currentCartId = this.getCurrentIdInvoice();

        const updatedCarts = state.carts.map((cart: any) => {
            if (cart.uuId === currentCartId) {
                const existingIndex = cart.items.findIndex((item: any) => item.ID === product.ID);

                let updatedItems;

                if (existingIndex > -1) {
                    updatedItems = cart.items.map((item: any, index: number) => {
                        if (index === existingIndex) {
                            return {
                                ...item,
                                isShowNote: !item.isShowNote,
                            };
                        }
                        return item;
                    });
                }

                return {
                    ...cart,
                    items: updatedItems,
                    totalItems: updatedItems.length,
                };
            }
            return cart;
        });

        CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, updatedCarts);
        this.getCurrentCart();
        return { ...state, carts: updatedCarts };
    }
    );

    readonly setNote = (args: { product: any; value: string }) =>
        this.updateProductField({ ...args, field: 'note', isGetCart: true });

    readonly setFeature = (args: { product: any; value: string }) =>
        this.updateProductField({ ...args, field: 'tinhChat', isGetCart: true });

    readonly setProductName = (args: { product: any; value: string }) =>
        this.updateProductField({ ...args, field: 'productName' });

    readonly setDvt = (args: { product: any; value: string }) =>
        this.updateProductField({ ...args, field: 'dvt' });

    readonly setTonKho = (args: { product: any; value: string }) =>
        this.updateProductField({ ...args, field: 'slTonKho', isGetCart: true });

    readonly setTt = (args: { product: any; value: number }) =>
        this.updateProductField({ ...args, field: 'THANH_TIEN', isGetCart: true });

    readonly setItems = (args: { product: any; value: any }) =>
        this.updateProductField({ ...args, field: 'items', isGetCart: true });

    readonly editModeProductName = this.updater((state: any, data: string) => {
        return { ...state, idEditProductName: data }
    });

    readonly changeQuantity = this.updater((state: any, product: any) => {
        const currentCartId = this.getCurrentIdInvoice();

        const updatedCarts = state.carts.map((cart: any) => {
            if (cart.uuId === currentCartId) {

                let existingIndex = 0;

                const matchingItems = (cart.items ?? []).filter((item: any) =>
                    item.UUID === product.product.UUID
                );

                if (matchingItems.length >= 2) {

                    existingIndex = cart.items.findIndex((item: any) => item.UUID === product.product.UUID && item.tinhChat == product.product.tinhChat);
                } else {

                    existingIndex = cart.items.findIndex((item: any) => item.UUID === product.product.UUID);
                }

                let updatedItems;

                if (existingIndex > -1) {
                    updatedItems = cart.items.map((item: any, index: number) => {
                        if (index === existingIndex) {
                            return {
                                ...item,
                                quantity: product.quantity,
                            };
                        }
                        return item;
                    });
                }

                return {
                    ...cart,
                    items: updatedItems,
                    totalItems: updatedItems?.length,
                };
            }
            return cart;
        });

        CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, updatedCarts);

        this.getCurrentCart();
        return { ...state, carts: updatedCarts };
    });

    readonly changeItemsQd = this.updater((state: any, { key, value, product }: { key: any, value: any, product: any }) => {
        const currentCartId = this.getCurrentIdInvoice();

        const updatedCarts = state.carts.map((cart: any) => {
            if (cart.uuId === currentCartId) {

                let existingIndex = 0;

                const matchingItems = (cart.items ?? []).filter((item: any) =>
                    item.UUID === product.UUID
                );

                if (matchingItems.length >= 2) {

                    existingIndex = cart.items.findIndex((item: any) => item.UUID === product.UUID && item.tinhChat == product.tinhChat);
                } else {

                    existingIndex = cart.items.findIndex((item: any) => item.UUID === product.UUID);
                }

                let updatedItems;

                if (existingIndex > -1) {
                    updatedItems = cart.items.map((item: any, index: number) => {
                        if (index === existingIndex) {
                            return {
                                ...item,
                                [key]: value,
                            };
                        }
                        return item;
                    });
                }

                return {
                    ...cart,
                    items: updatedItems,
                    totalItems: updatedItems?.length,
                };
            }
            return cart;
        });

        CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, updatedCarts);

        this.getCurrentCart();
        return { ...state, carts: updatedCarts };
    });

    readonly changeSalePrice = this.updater((state: any, product: any) => {
        const currentCartId = this.getCurrentIdInvoice();

        const updatedCarts = state.carts.map((cart: any) => {
            if (cart.uuId === currentCartId) {

                let existingIndex = 0;

                const matchingItems = (cart.items ?? []).filter((item: any) =>
                    item.UUID === product.product.UUID
                );

                if (matchingItems.length >= 2) {

                    existingIndex = cart.items.findIndex((item: any) => item.UUID === product.product.UUID && item.tinhChat == product.product.tinhChat);
                } else {

                    existingIndex = (cart.items ?? []).findIndex((item: any) => item.UUID === product.product.UUID);
                }

                let updatedItems;

                if (existingIndex > -1) {
                    updatedItems = cart.items.map((item: any, index: number) => {
                        if (index === existingIndex) {
                            return {
                                ...item,
                                TILE_GGIA: product.TILE_GGIA,
                                TIEN_GGIA: product.TIEN_GGIA,
                            };
                        }
                        return item;
                    });
                }

                return {
                    ...cart,
                    items: updatedItems,
                    totalItems: updatedItems?.length,
                };
            }
            return cart;
        });

        CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, updatedCarts);

        this.getCurrentCart();
        return { ...state, carts: updatedCarts };
    });

    readonly updateIsPrint = this.updater((state: any, isPrint: any) => {
        return { ...state, isPrinting: isPrint };

    });

    readonly changePrice = this.updater((state: any, product: any) => {
        const currentCartId = this.getCurrentIdInvoice();


        const updatedCarts = state.carts.map((cart: any) => {
            if (cart.uuId === currentCartId) {
                // Tìm xem sản phẩm đã có trong giỏ hàng chưa
                let existingIndex = 0;

                const matchingItems = (cart.items ?? []).filter((item: any) =>
                    item.UUID === product.product.UUID
                );


                if (matchingItems.length >= 2) {
                    existingIndex = cart.items.findIndex((item: any) => item.UUID === product.product.UUID && item.tinhChat == product.product.tinhChat);
                } else {
                    existingIndex = cart.items.findIndex((item: any) => item.UUID === product.product.UUID);
                }


                let updatedItems;

                if (existingIndex > -1) {
                    // Nếu đã tồn tại -> tăng số lượng
                    updatedItems = cart.items.map((item: any, index: number) => {
                        if (index === existingIndex) {
                            return {
                                ...item,
                                DON_GIA: product.price
                            };
                        }
                        return item;
                    });
                }

                return {
                    ...cart,
                    items: updatedItems,
                    totalItems: updatedItems?.length,
                };
            }
            return cart;
        });

        CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, updatedCarts);
        // this.getCurrentCart();
        return { ...state, carts: updatedCarts };
    });

    mapItems(items: any) {
        const _this = this;
        function getImage(item: any) {
            const tenData = _this.authService.getTenDataFromToken();
            const nhom = item?.NHOM || '';
            const maVt = item?.MA || '';
            const path = `${uploadPathServer}${tenData}/ANH_DOANHTHU/${new Date().getFullYear().toString()}/${nhom}${maVt}.png?ts=${new Date().getTime()}`;
            return path;
        }
        let result = [];

        if (items?.lenght <= 0) {
            return;
        }
        for (let i = 0; i < items.length; i++) {
            const element = items[i];
            result.push({
                quantity: element?.SO_LUONG,
                tinhChat: element?.TINH_CHAT,
                note: element?.GHI_CHUSP,
                isShowNote: false,
                TINH_CHAT: element?.TINH_CHAT,
                THUE_VAT: element?.THUE_VATSP,
                THANH_TIEN: element?.THANH_TIEN,
                TEN_VT: element?.TEN,
                SO_LUONG: element?.SO_LUONG,
                NHOM: element?.NHOM,
                MA_VT: element?.MA,
                ID: element?.ID_PRODUCT,
                UUID: this.generateUuid(),
                DV_TINH: element?.DV_TINH,
                DON_GIA: element?.DON_GIA,
                Category: element?.Category,
                IMAGE: getImage(element),
                TIEN_GGIA: element?.TIEN_GGIASP,
                TILE_GGIA: element?.TILE_GGIA,
                HANGHOA_DICHVU: element?.HANGHOA_DICHVU,
                NOT_THUE20: element?.NOT_THUE20,
                DVT_QUYDOI: element?.DVT_QUYDOI,
                TILE_QUYDOI: element?.TILE_QUYDOI,
                PHEP_TINH: element?.PHEP_TINH,
                TEN_DV_TINH_QD: element?.TEN_DV_TINH_QD,
                SO_LUONG_QD: element?.SO_LUONG_QD,
                DMDVTinhs: element?.DMDVTinhs ?? [],
            })
        }
        return result.length > 0 ? result.reverse() : [];
    }

    mapCustomerItem(customer: any, cart: any) {
        return {
            DIACHI: customer?.DIACHI ?? cart.customer?.DIACHI,
            EMAIL: customer?.KH_EMAIL ?? cart.customer?.EMAIL,
            FAX: customer?.FAX ?? cart.customer?.FAX,
            ID: customer?.KH_ID ?? cart.customer?.ID,
            MA_VT: customer?.KH_MA ?? cart.customer?.MA_VT,
            MDVQHNSach: customer?.KH_MDVQHNSach ?? cart.customer?.MDVQHNSach,
            MST: customer?.KH_MST ?? cart.customer?.MST,
            NHOM: customer?.NHOM ?? cart.customer?.NHOM,
            SO_CMT: customer?.KH_SO_CMT ?? cart.customer?.SO_CMT,
            TEL: customer?.TEL ?? cart.customer?.TEL,
            TEN_VT: customer?.KH_TENVTU ?? cart.customer?.TEN_VT,
            USER_NAME: customer?.USER_NAME ?? cart.customer?.USER_NAME,
        };
    }

    mapToExtraCus(customer: any, cart: any) {
        return {
            TEN_VT: customer.TEN_VT ?? cart?.extraCustomer?.TEN_VT,
            TEL: customer.TEL ?? cart?.extraCustomer?.TEL,
            DIA_CHI: customer.DIACHI ?? cart?.extraCustomer?.DIACHI,
            SO_CCCD: customer.SO_CMT ?? cart?.extraCustomer?.SO_CMT,
            DAI_DIEN: customer.LIENHE ?? cart?.extraCustomer?.LIENHE,
            EMAIL: customer.EMAIL ?? cart?.extraCustomer?.EMAIL,
            DIA_CHI_NHAN: customer.DIACHI ?? cart?.extraCustomer?.DIACHI,
            MST: customer.MST ?? cart?.extraCustomer?.MST
        };
    }

    readonly updateDetailInvoice = this.effect((trigger$: Observable<void>) =>
        trigger$.pipe(
            switchMap(() => {
                const currentCartId = this.getCurrentIdInvoice();
                return this.orderStore.getOrder$.pipe(
                    filter((order) => !!order),
                    map((order) => ({ currentCartId, order }))
                );
            }),
            tap(({ currentCartId, order }) => {
                this.patchState((state: any) => {
                    const updatedCarts = state.carts.map((cart: any) => {
                        if (cart.uuId !== currentCartId) return cart;

                        const items = this.mapItems(order?.Products) ?? cart.items ?? [];
                        const customer = this.mapCustomerItem(order?.Customer, cart) ?? cart?.customer ?? {};
                        const extraCustomer = this.mapToExtraCus(order?.Customer, cart);

                        return {
                            ...cart,
                            TONGTIEN: order?.TONG_TIEN ?? cart.TONGTIEN,
                            // customer: {
                            //     ...cart.customer,
                            //     DIACHI: order.Customer?.DIACHI ?? cart.customer?.DIACHI,
                            //     EMAIL: order.Customer?.KH_EMAIL ?? cart.customer?.EMAIL,
                            //     FAX: order.Customer?.FAX ?? cart.customer?.FAX,
                            //     ID: order.Customer?.KH_ID ?? cart.customer?.ID,
                            //     MA_VT: order.Customer?.KH_MA ?? cart.customer?.MA_VT,
                            //     MDVQHNSach: order.Customer?.KH_MDVQHNSach ?? cart.customer?.MDVQHNSach,
                            //     MST: order.Customer?.KH_MST ?? cart.customer?.MST,
                            //     NHOM: order.Customer?.NHOM ?? cart.customer?.NHOM,
                            //     SO_CMT: order.Customer?.KH_SO_CMT ?? cart.customer?.SO_CMT,
                            //     TEL: order.Customer?.TEL ?? cart.customer?.TEL,
                            //     TEN_VT: order.Customer?.KH_TENVTU ?? cart.customer?.TEN_VT,
                            //     USER_NAME: order.Customer?.USER_NAME ?? cart.customer?.USER_NAME,
                            // },
                            customer,
                            extraCustomer,
                            items,
                            note: order?.GHI_CHU ?? cart.note,
                            pttt: order?.TIEN_MAT != 0 ? "4" : (order?.TIEN_CARD != 0 ? "5" : "1"),
                            shop_id: order?.SHOP_ID ?? cart.shop_id,

                            isSaleTwentyPercent: order?.GIAM_VAT,
                            taxSaleAmount: order?.THUE_VAT || 0,

                            invoiceType: order?.TRANGTHAI_HD == 3 ? "TT" : (order?.TRANGTHAI_HD == 4 ? "DC" : "ROOT"),
                            rootInvoiceId: order.ID_REC || "",
                            rootInvoice: order?.ID_REC != "" || order?.ID_REC != null ? { KY_HIEU: order?.KIHIEU_THAYTHE, SO_HD: order?.SOHD_THAYTHE, MAUFULLHD: order?.MAUFULLHD, NGAY: order?.NGAYHD_THAYTHE } : null,


                            totalItems: items.length,
                            ts: order?.TILE_VAT ?? cart.ts,
                            uuId: cart.uuId,
                            isShowQrcode: false


                        };
                    });

                    this.updateCarts(updatedCarts);

                    return { ...state, carts: updatedCarts };
                });


            })
        )
    );

    readonly updateCarts = this.updater((state, updatedCarts: any[]) => {
        CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, updatedCarts);
        this.getCurrentCart();
        return { ...state, carts: updatedCarts };
    });


    readonly changeThueSuat = this.updater((state: any, product: any) => {
        const currentCartId = this.getCurrentIdInvoice();


        const updatedCarts = state.carts.map((cart: any) => {
            if (cart.uuId === currentCartId) {
                // Tìm xem sản phẩm đã có trong giỏ hàng chưa
                let existingIndex = 0;

                const matchingItems = (cart.items ?? []).filter((item: any) =>
                    item.UUID === product.product.UUID
                );


                if (matchingItems.length >= 2) {
                    existingIndex = cart.items.findIndex((item: any) => item.UUID === product.product.UUID && item.tinhChat == product.product.tinhChat);
                } else {
                    existingIndex = cart.items.findIndex((item: any) => item.UUID === product.product.UUID);
                }


                let updatedItems;

                if (existingIndex > -1) {
                    updatedItems = cart.items.map((item: any, index: number) => {
                        if (index === existingIndex) {
                            return {
                                ...item,
                                THUE_VAT: product.vat
                            };
                        }
                        return item;
                    });
                }

                return {
                    ...cart,
                    items: updatedItems,
                    totalItems: updatedItems?.length,
                };
            }
            return cart;
        });

        CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, updatedCarts);
        this.getCurrentCart();
        return { ...state, carts: updatedCarts };
    });

    readonly selectCustomerToTab = this.updater((state: any, customer: any) => {
        const currentCartId = this.getCurrentIdInvoice();
        //TÌM HÓA đơn đang active  
        //ta thêm customer vào trong hóa đơn đó
        //nếu có rồi thì ta xóa nó đi rồi thêm lại
        //xong lưu lại thôi
        const updatedCarts = state.carts.map((cart: any) => {
            if (cart.uuId === currentCartId) {
                return {
                    ...cart,
                    customer: customer,
                    extraCustomer: this.mapToExtraCustomerModel(customer)
                };
            }
            return cart;
        });


        CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, updatedCarts);
        return { ...state, carts: updatedCarts };
    }
    );

    readonly selectCustomerToTabInMobile = this.updater((state: any, customer: any) => {

        return { ...state, customerMobile: customer, extraCustomerMobile: this.mapToExtraCustomerModel(customer) };
    });

    readonly selectExtraCustomerToTabInMobile = this.updater((state: any, customer: any) => {

        return { ...state, extraCustomerMobile: customer };
    }
    );

    readonly removeCustomer = this.updater((state: any) => {
        const currentCartId = this.getCurrentIdInvoice();
        const updatedCarts = state.carts.map((cart: any) => {
            if (cart.uuId === currentCartId) {
                return { ...cart, customer: {}, extraCustomer: {} };
            }
            return cart;
        });

        CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, updatedCarts);

        // ← THÊM: cập nhật currentCart ngay lập tức
        const updatedCurrentCart = updatedCarts.find((c: any) => c.uuId === currentCartId) || null;

        return {
            ...state,
            carts: updatedCarts,
            currentCart: updatedCurrentCart  // ← force update currentCart
        };
    });


    readonly saveExtraCustomer = this.updater((state: any, req: any) => {
        const currentCartId = this.getCurrentIdInvoice();
        //TÌM HÓA đơn đang active  
        //ta thêm customer vào trong hóa đơn đó
        //nếu có rồi thì ta xóa nó đi rồi thêm lại
        //xong lưu lại thôi
        const updatedCarts = state.carts.map((cart: any) => {
            if (cart.uuId === currentCartId) {
                return {
                    ...cart,
                    extraCustomer: req.req,
                };
            }
            return cart;
        });

        CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, updatedCarts);

        return { ...state, carts: updatedCarts };
    }
    );

    readonly updateCartField = this.updater((state: any, { key, value, isGetCart }: { key: any, value: any, isGetCart?: any }) => {
        const currentCartId = this.getCurrentIdInvoice();
        //TÌM HÓA đơn đang active  
        //ta set note 
        //nếu có rồi thì ta xóa nó đi rồi thêm lại
        //xong lưu lại thôi
        const updatedCarts = state.carts.map((cart: any) => {
            if (cart.uuId === currentCartId) {
                return {
                    ...cart,
                    [key]: value
                };
            }
            return cart;
        });


        CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, updatedCarts);
        if (window.innerWidth <= 768 || isGetCart == true) {
            this.getCurrentCart();
        }

        return { ...state, carts: updatedCarts };
    }
    );

    readonly saveOrder = this.effect((trigger$: Observable<OrderCreateReq>) => trigger$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        withLatestFrom(this.getCurrentCart$, this.keygaimStore.ttu$),
        filter(([_, cart]) => {
            const isValid = !!cart.customer?.ID;
            const items = cart.items;
            if (!isValid || items.length <= 0) {
                // alert('Bạn chưa chọn khách hàng');
                this.toastr.error('Bạn chưa chọn sản phẩm hoặc khách hàng');
                this.loadingService.hide()
            }
            return isValid && items.length;
        }),
        tap(([param]) => this.patchState({ isLoadingBtn: true })),
        switchMap(([param, cart, tt]) => {
            const accountId = this.authService.getUserIdFromToken();
            const customerId = cart.customer?.ID ;

            const ckCart = JSON.parse(CusStorageManager.getFromLocalStorage(`${this.saleTabs}`) ?? "")
            const currentCart = ckCart.find((item: any) => item.uuId == cart.uuId);
            const thueVatList = ["0%", "5%", "8%", "10%", "KCT", "KKKNT"]

            const products: OrderDetail[] = (cart.items?.map((p: any) => ({
                ProductName: p.TEN_VT ?? p.productName ?? '',
                ProductId: p.ID ?? 0,
                Quantity: (p.tinhChat == 4 || p.tinhChat == 6 || p.tinhChat == 3) ? 0 : (p?.quantity ?? 0),
                Price: (p.tinhChat == 4 || p.tinhChat == 6 || p.tinhChat == 2) ? 0 : p?.DON_GIA ?? 0,
                Note: p?.note ?? '',
                TinhChat: p?.tinhChat ?? 1,
                DVT: p?.DV_TINH ?? p?.dvt ?? '',
                TotalPrice: (p.tinhChat == 4 || p.tinhChat == 6 || p.tinhChat == 2) ? 0
                    : (p.DVT_QUYDOI == 'True' ? p.DON_GIA * p.SO_LUONG_QD : p.THANH_TIEN),
                CHOT: p?.quantity ?? 0,
                ORDER_SL: p?.SO_LUONG_ORDER ?? p?.quantity ?? 0,
                TRA_LAI: p?.SO_LUONG_TRA ?? 0,
                SalePercent: (tt == '88') ? 0 : p.TILE_GGIA ?? 0,
                NOT_THUE20: p?.NOT_THUE20 ?? false,
                DVT_QUYDOI: p?.DVT_QUYDOI ?? 'False',
                TILE_QUYDOI: p?.TILE_QUYDOI ?? 0,
                PHEP_TINH: p?.PHEP_TINH ?? '',
                TEN_DV_TINH_QD: p?.TEN_DV_TINH_QD ?? '',
                SO_LUONG_QD: p?.SO_LUONG_QD ?? 0,
            })) ?? []);  // ← thêm ?? [] ở đây


            const now = new Date();
            const formatDate = (d: Date) =>
                `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
            const formatTime = (d: Date) =>
                `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

            const request: CreateOrderRequest = {
                UserId: parseInt(accountId!),
                CustomerId: customerId,
                Details: products,
                Note: cart.note ?? '',
                PTTT: currentCart.pttt ?? '4',
                CK: 0,
                TS: currentCart.ts ?? '0',
                TONGTIEN: param.req?.totalPaid ?? currentCart.TONGTIEN ?? 0,
                FnType: param.type ?? 'Print',
                ShopId: currentCart.shop_id ?? '',
                IsSaleTwentyPercent: currentCart.isSaleTwentyPercent ?? false,
                TaxSaleAmount: currentCart.taxSaleAmount ?? 0,
                InvoiceType: currentCart.invoiceType ?? 'ROOT',
                RootInvoiceId: currentCart.rootInvoice?.SHOP_ID ?? currentCart?.rootInvoiceId ?? '',
                BarId: currentCart.BAR_ID ?? '',
                BanId: parseInt(currentCart.MA_BAN?.replace(/\D/g, '') || '0'),
                TenKh: currentCart.extraCustomer?.TEN_VT ?? '',
                Address: currentCart.extraCustomer?.DIA_CHI ?? '',
                CCCD: currentCart.extraCustomer?.SO_CCCD ?? '',
                Email: currentCart.extraCustomer?.EMAIL ?? '',
                Tel: currentCart.extraCustomer?.TEL ?? '',
                TenNMua: currentCart.extraCustomer?.DAI_DIEN ?? '',
                DIA_CHI_NHAN: currentCart.extraCustomer?.DIA_CHI_NHAN ?? '',
                IsTenDvTrenHoaDon: currentCart.extraCustomer?.ISHIEN_THITENDV ?? false,
                NGAY_DEN: formatDate(now),
                GIO_DEN: formatTime(now),
                GIO_DI: formatTime(now),
                NGAY_DI: formatDate(now),
                SO_KHACH: String(currentCart.SO_KHACH ?? '0'),
                PhanLoai: '1',
                Pincode: param.req?.pinCode ?? ''
            };

            var POLL_INTERVAL = timeToInterval;

            return this.orderService.createOrder(request).pipe(
                tapResponse(
                    async (response: ApiResponse<any>) => {
                        // Optional: clear cart from local state
                        if (response.StatusCode == 200) {
                            const msg: any[] = [{ severity: 'success', detail: 'Thanh toán thành công' }];

                            this.patchState({ doneOrder: true, isLoading: false });
                            this.resetSearchFieldProduct({ type: 'product', isRemoveKeyWord: true });
                            if (param.req.isPrint) {
                                this.orderStore.getDetailOrder(response.Data.Shop_id);
                                const order = await firstValueFrom(
                                    this.orderStore.select(state => state.orderInfo).pipe(
                                        filter(order => !!order),
                                        take(1)
                                    )
                                );
                                this.billService.printerBill(billTypes[0]).subscribe({
                                    next: (item) => {
                                        this.signalRService.joinGroup(item.Data.JobId);
                                    },
                                    error: (err) => {
                                        console.error('Lỗi in bill:', err);
                                        this.toastr.error("Bạn chưa tạo mẫu bill trên phần mềm!")
                                        return;
                                    }
                                });

                                this.getIsPrinting$.pipe(takeUntilDestroyed(this.destroy)).subscribe(item => {
                                    if (item == true) {
                                        this.closeTab(cart);
                                        this.patchState({ isPrinting: false })
                                    }
                                })

                                this.closeTab(cart);
                                this.patchState({ isPrinting: false })


                            } else {
                                var isSudungHsm = await firstValueFrom(this.keygaimStore.sudungHsm$);
                                var isSuDungIntrust = await firstValueFrom(this.keygaimStore.sudungIntrust$);
                                var isMTT = await firstValueFrom(this.keygaimStore.sudungMtt$);

                                if (isSudungHsm.isSudung == "" && isSuDungIntrust.isSudung == "" && isMTT == "1") {
                                    //thực hiện polling api
                                    // interval(POLL_INTERVAL)
                                    //     .pipe(
                                    //         takeUntil(this.stopPolling$),
                                    //         tap(() => this.pollUsbToken(response.Data.Shop_id))
                                    //     )
                                    //     .subscribe();

                                    // this.pollStop = interval(POLL_INTERVAL)
                                    //     .subscribe(() => this.pollUsbToken(response.Data.Shop_id));

                                    this.closeTab(cart);

                                }
                                else {
                                    this.closeTab(cart);
                                }
                            }

                            //thực hiện gọi status trên hệ thống mobifone sau khi ký xong xem thế nào
                            var isSuDungIntrust = await firstValueFrom(this.keygaimStore.sudungIntrust$);
                            var isMTT = await firstValueFrom(this.keygaimStore.sudungMtt$);
                            if (isSuDungIntrust.isSudung == '1' && isMTT == '1') {
                                var req = {
                                    param: param,
                                    shopId: response.Data.Shop_id
                                }

                                this.getStatusOrderMobifone(req);
                            } else {
                                param.onSuccess?.(msg);

                            }

                            this.loadingService.hide()

                            if (this.router.url === '/sale/create/payment') {
                                setTimeout(() => {
                                    this.router.navigate(['/sale/create']);
                                }, 1700);
                            }
                            this.patchState({ isLoadingBtn: false, isErrorIntrust: false });

                        }
                    },
                    (error: any) => {
                        console.error('=== API Error ===', error);
                        console.error('=== Error Message ===', error?.error?.Message);
                        console.error('=== Error Data ===', error?.error?.Data);
                        console.error('=== Request sent ===', request); // ← thêm để xem request
                        const isIntrustError = !!error?.error?.Message?.includes("INTRUST");
                        if (error?.error?.Data != null) {
                            //save all file xml về
                            if (error?.error?.Data?.JSON != null) {
                                CusStorageManager.saveToLocalStorage(`JSON_MTT`, error.error.Data?.JSON);
                            }
                            CusStorageManager.saveToLocalStorage(`XMLNB_INTRUST`, error.error.Data?.XMLNB);
                            CusStorageManager.saveToLocalStorage(`XMLNNT_INTRUST`, error.error.Data?.XMLNNT);
                        }
                        const msg: any[] = [{ severity: 'error', detail: error?.error?.Message ?? "Thất bại", isErrorIntrust: isIntrustError }];
                        param.onFail?.(msg);
                        this.setIsErrorIntrust(isIntrustError);
                        this.patchState({ isLoadingBtn: false });
                        this.getStatusOrder(request.ShopId ?? '');
                        this.loadingService.hide()
                        return;
                    }
                )
            );
        })
    ));

    readonly signUsbToken = this.effect((trigger$: Observable<OrderCreateReq>) => trigger$.pipe(
        tap(() => {
            this.loadingService.show()
            this.getCurrentCart();
        }),
        withLatestFrom(this.getCurrentCart$, this.keygaimStore.ttu$),
        tap(([param]) => this.patchState({ isLoadingBtn: true })),
        switchMap(([param, cart, tt]) => {

            var POLL_INTERVAL = timeToInterval;
            var currentCartId = this.getCurrentIdInvoice();
            return this.orderService.signUsbToken(cart?.shop_id).pipe(
                tapResponse(
                    async (response: ApiResponse<any>) => {
                        // Optional: clear cart from local state
                        if (response.StatusCode == 200) {
                            const msg: any[] = [{ severity: 'success', detail: 'Thanh toán thành công' }];

                            var isSudungHsm = await firstValueFrom(this.keygaimStore.sudungHsm$);
                            var isSuDungIntrust = await firstValueFrom(this.keygaimStore.sudungIntrust$);
                            var isMTT = await firstValueFrom(this.keygaimStore.sudungMtt$);

                            if (isSudungHsm.isSudung == "" && isSuDungIntrust.isSudung == "" && isMTT == "1") {
                                //thực hiện polling api
                                // interval(POLL_INTERVAL)
                                //     .pipe(
                                //         takeUntil(this.usbPolling$),
                                //         tap(() => this.pollUsbToken(cart?.shop_id))
                                //     )
                                //     .subscribe();
                                // this.pollingSub = interval(POLL_INTERVAL)
                                //     .subscribe(() => this.pollUsbToken(cart?.shop_id));
                            }
                            else {
                                this.closeTab(cart);
                            }

                            this.loadingService.hide()

                            if (this.router.url === '/sale/create/payment') {
                                setTimeout(() => {
                                    this.router.navigate(['/sale/create']);
                                }, 1700);
                            }
                            param.onSuccess?.(msg);

                            this.patchState({ isLoadingBtn: false, isErrorIntrust: false });

                        }
                    },
                    (error: any) => {
                        const isIntrustError = !!error?.error?.Message?.includes("INTRUST");
                        if (error?.error?.Data != null) {
                            //save all file xml về
                            if (error?.error?.Data?.JSON != null) {
                                CusStorageManager.saveToLocalStorage(`JSON_MTT`, error.error.Data?.JSON);
                            }
                            CusStorageManager.saveToLocalStorage(`XMLNB_INTRUST`, error.error.Data?.XMLNB);
                            CusStorageManager.saveToLocalStorage(`XMLNNT_INTRUST`, error.error.Data?.XMLNNT);
                        }
                        const msg: any[] = [{ severity: 'error', detail: error?.error?.Message ?? "Thất bại", isErrorIntrust: true }];
                        this.setIsErrorIntrust(true);
                        this.patchState({ isLoadingBtn: false });
                        // this.getStatusOrder(request.ShopId);
                        param.onFail?.(msg);
                        this.loadingService.hide()
                        return;
                    }
                )
            );
        })
    ));


    readonly getStatusOrder = this.effect((param$: Observable<string>) => param$.pipe(
        tap(() => this.patchState({ isLoading: true })),
        switchMap((param) => this.orderService.getStatusOrder(param, "SYSTEM").pipe(
            tapResponse((response: ApiResponse<any>) => {

                if (response.Data.LOAI == "1") {
                    this.setIsErrorIntrust(true);
                }
                this.patchState({
                    isLoading: false,
                });
            }, error => {
                this.patchState({ isLoading: false });
            })
        ))
    ));

    readonly getStatusOrderMobifone = this.effect((param$: Observable<any>) => param$.pipe(
        tap(() => this.patchState({ isLoading: true })),
        switchMap((param) => this.orderService.getStatusOrder(param.shopId, "MOBIFONE").pipe(
            tapResponse((response: ApiResponse<any>) => {
                if (response.StatusCode == 200) {
                    param.param.onSuccess?.([{ severity: 'success', detail: `Phát hành thành công - Trạng thái: ${response.Data.Tthai}` }]);
                }


                this.patchState({
                    isLoading: false,
                });
            }, error => {
                this.patchState({ isLoading: false });
            })
        ))
    ));

    readonly signXml = this.effect((trigger$: Observable<any>) => trigger$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        withLatestFrom(this.getCurrentCart$, this.keygaimStore.ttu$),
        filter(([_, cart]) => {
            const isValid = !!cart.customer?.ID;
            const items = cart.items;
            if (!isValid || items.length <= 0) {
                // alert('Bạn chưa chọn khách hàng');
                this.toastr.error('Bạn chưa chọn sản phẩm hoặc khách hàng');
                this.loadingService.hide()

            }

            return isValid && items.length;
        }),
        tap(([param]) => this.patchState({ isLoadingBtn: true })),
        switchMap(([param, cart, tt]) => {

            const ckCart = JSON.parse(CusStorageManager.getFromLocalStorage(`${this.saleTabs}`) ?? "")
            const currentCart = ckCart.find((item: any) => item.uuId == cart.uuId);

            const req: CreateSignXmlRequest = {
                ShopId: currentCart.shop_id,
                Pincode: param.req.pinCode ?? ""
            }

            return this.orderService.signXml(req).pipe(
                tapResponse(
                    async (response: ApiResponse<any>) => {

                        // Optional: clear cart from local state
                        if (response.StatusCode == 200) {
                            const msg: any[] = [{ severity: 'success', detail: 'Phát hành thành công' }];

                            this.patchState({ doneOrder: true, isLoading: false });
                            this.resetSearchFieldProduct({ type: 'product', isRemoveKeyWord: true });

                            this.closeTab(cart);

                            var isSuDungIntrust = await firstValueFrom(this.keygaimStore.sudungIntrust$);
                            if (isSuDungIntrust) {
                                var req = {
                                    param: param,
                                    shopId: currentCart.shop_id
                                }

                                this.getStatusOrderMobifone(req);
                            } else {
                                param.onSuccess?.(msg);

                            }


                            this.loadingService.hide()

                            if (this.router.url === '/sale/create/payment') {
                                this.router.navigate(['/sale/create']);
                            }
                            this.patchState({ isLoadingBtn: false, isErrorIntrust: false });
                        }
                    },
                    (error: any) => {
                        const isIntrustError = !!error?.error?.Message?.includes("INTRUST");
                        if (error?.error?.Data != null) {
                            //save all file xml về
                            if (error?.error?.Data?.JSON != null) {
                                CusStorageManager.saveToLocalStorage(`JSON_MTT`, error.error.Data?.JSON);
                            }
                            CusStorageManager.saveToLocalStorage(`XMLNB_INTRUST`, error.error.Data?.XMLNB);
                            CusStorageManager.saveToLocalStorage(`XMLNNT_INTRUST`, error.error.Data?.XMLNNT);
                        }
                        const msg: any[] = [{ severity: 'error', detail: error?.error?.Message ?? "Phát hành thất bại", isErrorIntrust: isIntrustError }];
                        param.onFail?.(msg);
                        this.patchState({ isLoadingBtn: false, isErrorIntrust: true });
                        this.getStatusOrder(req.ShopId);
                        this.loadingService.hide()

                        return;
                    }
                )
            );
        })
    ));

    readonly signXmlDetail = this.effect((trigger$: Observable<any>) => trigger$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        withLatestFrom(this.getCurrentCart$, this.keygaimStore.ttu$),
        tap(([param]) => this.patchState({ isLoadingBtn: true })),
        switchMap(([param, cart, tt]) => {

            const req: CreateSignXmlRequest = {
                ShopId: param.req.shop_Id,
                Pincode: param.req.pinCode ?? ""
            }

            return this.orderService.signXml(req).pipe(
                tapResponse(
                    async (response: ApiResponse<any>) => {

                        // Optional: clear cart from local state
                        if (response.StatusCode == 200) {
                            const msg: any[] = [{ severity: 'success', detail: 'Phát hành thành công' }];

                            var req = {
                                param: param,
                                shopId: param.req.shop_Id
                            }

                            this.getStatusOrderMobifone(req);
                            // param.onSuccess?.(msg);

                            this.loadingService.hide()

                            this.patchState({ isLoadingBtn: false, isErrorIntrust: false });
                        }
                    },
                    (error: any) => {
                        const isIntrustError = !!error?.error?.Message?.includes("INTRUST");
                        if (error?.error?.Data != null) {
                            //save all file xml về
                            if (error?.error?.Data?.JSON != null) {
                                CusStorageManager.saveToLocalStorage(`JSON_MTT`, error.error.Data?.JSON);
                            }
                            CusStorageManager.saveToLocalStorage(`XMLNB_INTRUST`, error.error.Data?.XMLNB);
                            CusStorageManager.saveToLocalStorage(`XMLNNT_INTRUST`, error.error.Data?.XMLNNT);
                        }
                        const msg: any[] = [{ severity: 'error', detail: error?.error?.Message ?? "Ký số thất bại", isErrorIntrust: isIntrustError }];
                        param.onFail?.(msg);
                        this.patchState({ isLoadingBtn: false, isErrorIntrust: true });
                        this.getStatusOrder(req.ShopId);
                        this.loadingService.hide()

                        return;
                    }
                )
            );
        })
    ));

    readonly saveTempOrder = this.effect((trigger$: Observable<OrderCreateTemp>) => trigger$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        withLatestFrom(this.getCurrentCart$, this.currentCartItems$, this.keygaimStore.ttu$, this.keygaimStore.tonKho$),
        filter(([param, cart]) => {
            const isSaveTemp = (param as any).isSaveTemp === true;
            const items = cart.items;

            if (items.length <= 0) {
                this.toastr.error('Chưa có sản phẩm trong đơn');
                this.loadingService.hide();
                return false;
            }

            if (isSaveTemp) return true;

            const isValid = !!cart.customer?.ID;
            if (!isValid) {
                this.toastr.error('Bạn chưa chọn khách hàng');
                this.loadingService.hide();
            }
            return isValid;
        }),
        tap(([param]) => this.patchState({ isLoadingBtn: true })),
        switchMap(([param, cart, cartitems, tt, tonKho]) => {
            const accountId = this.authService.getUserIdFromToken();
            const customerId = cart.customer?.ID;


            const ckCart = JSON.parse(CusStorageManager.getFromLocalStorage(`${this.saleTabs}`) ?? "")
            const currentCart = ckCart.find((item: any) => item.uuId == cart.uuId);
            const thueVatList = ["0%", "5%", "8%", "10%", "KCT", "KKKNT"]

            const products: OrderDetail[] = (cartitems?.map((p: any) => ({
                ProductName: p.TEN_VT ?? p.productName ?? '',
                ProductId: p.ID ?? 0,
                Quantity: (p.tinhChat == 4 || p.tinhChat == 6 || p.tinhChat == 3) ? 0 : (p?.quantity ?? 0),
                Price: (p.tinhChat == 4 || p.tinhChat == 6 || p.tinhChat == 2) ? 0 : p?.DON_GIA ?? 0,
                Note: p?.note ?? '',
                TinhChat: p?.tinhChat ?? 1,
                DVT: p?.DV_TINH ?? p?.dvt ?? '',
                TotalPrice: (p.tinhChat == 4 || p.tinhChat == 6 || p.tinhChat == 2) ? 0
                    : (p.DVT_QUYDOI == 'True' ? p.DON_GIA * p.SO_LUONG_QD : p.THANH_TIEN),
                CHOT: p?.quantity ?? 0,
                ORDER_SL: p?.SO_LUONG_ORDER ?? p?.quantity ?? 0,
                TRA_LAI: p?.SO_LUONG_TRA ?? 0,
                SalePercent: (tt == '88') ? 0 : p.TILE_GGIA ?? 0,
                NOT_THUE20: p?.NOT_THUE20 ?? false,
                DVT_QUYDOI: p?.DVT_QUYDOI ?? 'False',
                TILE_QUYDOI: p?.TILE_QUYDOI ?? 0,
                PHEP_TINH: p?.PHEP_TINH ?? '',
                TEN_DV_TINH_QD: p?.TEN_DV_TINH_QD ?? '',
                SO_LUONG_QD: p?.SO_LUONG_QD ?? 0,
            })) ?? []);
            const now = new Date();
            const formatDate = (d: Date) =>
                `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
            const formatTime = (d: Date) =>
                `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;


            // ✅ Mới — PascalCase theo interface mới
            const request: CreateOrderRequest = {
                UserId: parseInt(accountId!),
                CustomerId: customerId,
                Details: products,
                Note: cart.note ?? '',
                PTTT: currentCart.pttt ?? '4',
                CK: 0,
                TS: currentCart.ts ?? '0',
                TONGTIEN: param.req?.totalPaid ?? 0,
                FnType: param.type ?? 'Print',
                ShopId: currentCart.shop_id ?? '',
                IsSaleTwentyPercent: currentCart.isSaleTwentyPercent ?? false,
                TaxSaleAmount: currentCart.taxSaleAmount ?? 0,
                InvoiceType: currentCart.invoiceType ?? 'ROOT',
                RootInvoiceId: currentCart.rootInvoice?.SHOP_ID ?? currentCart?.rootInvoiceId ?? '',
                BarId: currentCart.BAR_ID ?? '',
                BanId: parseInt(currentCart.MA_BAN?.replace(/\D/g, '') || '0'),
                TenKh: currentCart.extraCustomer?.TEN_VT ?? '',
                Address: currentCart.extraCustomer?.DIA_CHI ?? '',
                CCCD: currentCart.extraCustomer?.SO_CCCD ?? '',
                Email: currentCart.extraCustomer?.EMAIL ?? '',
                Tel: currentCart.extraCustomer?.TEL ?? '',
                TenNMua: currentCart.extraCustomer?.DAI_DIEN ?? '',
                DIA_CHI_NHAN: currentCart.extraCustomer?.DIA_CHI_NHAN ?? '',
                IsTenDvTrenHoaDon: currentCart.extraCustomer?.ISHIEN_THITENDV ?? false,
                NGAY_DEN: formatDate(now),
                GIO_DEN: formatTime(now),
                GIO_DI: formatTime(now),
                NGAY_DI: formatDate(now),
                SO_KHACH: String(currentCart.SO_KHACH ?? '0'),
                PhanLoai: '1',
                Pincode: param.req?.pinCode ?? ''


            };
            console.log('=== saveTempOrder request ===', JSON.stringify(request));

            return this.orderService.createOrder(request).pipe(
                tapResponse(
                    async (response: ApiResponse<any>) => {
                        // Optional: clear cart from local state
                        if (response.StatusCode == 200) {
                            //lấy shop_id cập nhật lại vào đây
                            // if(tonKho)
                            if (tonKho?.isTonKho != '1') {
                                this.updateCartField({ key: "shop_id", value: response.Data.Shop_id })
                                this.updateCartField({ key: "code", value: response.Data.soDonHang })
                            }
                            //rồi tạo request để gọi hàm print pdf nhé
                            const re: PrintPdfReq = {
                                req: {
                                    id: response.Data.Shop_id,
                                    inchuyendoi: false,
                                    type: "PDF",
                                    removeInvoice: "0"
                                },
                                onFail: (errorMessage: any) => {
                                    this.messageService.add({
                                        severity: errorMessage[0].severity,
                                        summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
                                        detail: errorMessage[0].detail,
                                        life: notiTime
                                    });
                                    if (errorMessage[0].severity != "error") {
                                    }
                                },
                                onSuccess: (errorMessage: any) => {
                                }
                            }
                            if (param.isPdf == true) {
                                const re: PrintPdfReq = {
                                    req: {
                                        id: response.Data.Shop_id,
                                        inchuyendoi: false,
                                        type: 'PDF',
                                        removeInvoice: '0'
                                    },
                                    onFail: (errorMessage: any) => {
                                        this.messageService.add({
                                            severity: errorMessage[0].severity,
                                            summary: 'Thất bại',
                                            detail: errorMessage[0].detail,
                                            life: notiTime
                                        });
                                    },
                                    onSuccess: (errorMessage: any) => { }
                                };
                                this.orderStore.printPdf(re);
                                const msg: any[] = [{ severity: 'success', detail: '', shopId: response.Data.Shop_id }];
                                param.onSuccess(msg);
                            } else if (param.isBill == true) {
                                this.orderStore.updateOrderInfo(null);
                                this.orderStore.getDetailOrder(response.Data.Shop_id);

                                const order = await firstValueFrom(
                                    this.orderStore.select((state: any) => state.orderInfo).pipe(
                                        filter((order: any) => !!order),
                                        take(1)
                                    )
                                );

                                this.billService.printerBill(billTypes[1]).subscribe({
                                    next: (item: any) => {
                                        this.signalRService.joinGroup(item.Data.JobId);
                                        const msg: any[] = [{ severity: 'success', detail: 'Lưu tạm thành công', shopId: response.Data.Shop_id }];
                                        param.onSuccess(msg);
                                    },
                                    error: (err: any) => {
                                        if (err.status == 500) {
                                            this.toastr.error('Bạn chưa tạo mẫu bill trên phần mềm!');
                                        }
                                    }
                                });
                            } else if (param.isSaveTemp == true) {
                                // this.toastr.success('Lưu tạm đơn hàng thành công');
                                const msg: any[] = [{ severity: 'success', detail: 'Lưu tạm thành công' }];
                                param.onSuccess(msg)
                            }


                            this.loadingService.hide()
                            this.patchState({ isLoadingBtn: false, jobIdBill: response.Data.JobId });
                        }
                    },
                    (error: any) => {
                        console.error('=== API Error ===', error);
                        console.error('=== Error Message ===', error?.error?.Message);
                        console.error('=== Error Data ===', error?.error?.Data);
                        console.error('=== Request sent ===', request); // ← thêm để xem request

                        const msg: any[] = [{ severity: 'error', detail: error?.error?.Message ?? 'Lỗi hệ thống thất bại' }];
                        param.onSuccess?.(msg);
                        this.patchState({ isLoadingBtn: false });
                        this.loadingService.hide()

                        return;
                    }
                )
            );
        })
    ));

    readonly setFieldStore = this.updater((state: any, { key, data }: { key: string, data: any }) => {
        return { ...state, [key]: data };
    });

    private getCurrentIdInvoice() {
        const currentCartId = CusStorageManager.getFromLocalStorage(`${this.saleActive}`)
            && CusStorageManager.getFromLocalStorage(`${this.saleActive}`) !== 'undefined'
            ? JSON.parse(CusStorageManager.getFromLocalStorage(`${this.saleActive}`)!)
            : '';

        return currentCartId;
    }

    private readonly updateProductField = this.updater((
        state: any,
        {
            product,
            field,
            value,
            isGetCart
        }: { product: any; field: keyof typeof product; value: any, isGetCart?: boolean }
    ) => {
        const currentCartId = this.getCurrentIdInvoice();


        const updatedCarts = state.carts.map((cart: any) => {
            if (cart.uuId === currentCartId) {
                let existingIndex = 0;

                const matchingItems = (cart.items ?? []).filter((item: any) =>
                    item.UUID === product.UUID
                );

                if (matchingItems.length >= 2) {
                    existingIndex = cart.items.findIndex((item: any) => item.UUID === product.UUID && item.tinhChat == product.tinhChat);
                } else {
                    existingIndex = (cart.items ?? []).findIndex((item: any) => item.UUID === product.UUID);
                }


                if (existingIndex === -1) return cart;

                const updatedItems = cart.items.map((item: any, index: number) => {
                    if (index === existingIndex) {
                        return {
                            ...item,
                            [field]: value,
                        };
                    }
                    return item;
                });

                return {
                    ...cart,
                    items: updatedItems,
                    totalItems: updatedItems.length,
                };
            }
            return cart;
        });

        CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, updatedCarts);

        if (isGetCart) {
            this.getCurrentCart();
        }
        return { ...state, carts: updatedCarts };
    });

    get signalRService(): SignalRService {
        return this.injector.get(SignalRService);
    }

    readonly setCarts = this.updater((state) => {
        this.patchState({ carts: [] })
        return { ...state };
    });

    readonly setIsErrorIntrust = this.updater((state, isError: any) => {
        this.patchState({ isErrorIntrust: isError })
        return { ...state, isErrorIntrust: isError };
    })
    readonly addTabForTable = this.updater((state, payload: { uuId: string, name: string }) => {
        // Kiểm tra đã tồn tại chưa
        const exists = state.carts.find((c: any) => c.uuId === payload.uuId);
        if (exists) {
            CusStorageManager.saveToLocalStorage(`${this.saleActive}`, payload.uuId);
            return { ...state, currentCart: exists };
        }

        const newTab: any = {
            uuId: payload.uuId,     // ← dùng table.id làm uuId
            items: [],
            type: '1',
            totalItems: 0,
            code: payload.name,
            pttt: '4',
            note: '',
            ck: '0',
            ts: '0',
            isSaleTwentyPercent: false,
            taxSaleAmount: 0,
            invoiceType: 'ROOT',
            rootInvoiceId: ''
        };

        const updatedCarts = [...state.carts, newTab];
        CusStorageManager.saveToLocalStorage(`${this.saleTabs}`, updatedCarts);
        CusStorageManager.saveToLocalStorage(`${this.saleActive}`, newTab.uuId);

        return { ...state, carts: updatedCarts, currentCart: newTab };
    });
}

