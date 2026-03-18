import { Inject, inject, Injectable } from "@angular/core";
import { Background, Frame, IInvoiceEditor, InvoiceCategory, InvoiceObject } from "./invoice/interfaces/invoice-editor.interface";
import { IInvoiceCore } from "./invoice/core/invoice-core.interface";
import { getCurrentFormatNumber, setFormatData, UtilManager } from "./invoice/invoice-util.service";
import { InvoiceBussiness } from "./invoice/invoice-business.service";
import { Observable } from "rxjs";
import { Invoice } from "./invoice/core/invoice-core.service";
import { DataFake, idHidden, selectedTitle } from "./invoice/const/data";
import { CusStorageManager } from "../storage.service";
import { AuthService } from "../api/auth.service";
import { InvoiceService } from "../api/invoice.service";
import './invoice/libs/spectrum/spectrum.js';
import { OutputAccordion } from "../../../features/invoice/components/accordion/accordion";
import { NotificationService } from "../notification.service";
import { LoadingService } from "../loading.service";
import { GroupItemStore } from "../../stores/group.store";
import imageCompression from 'browser-image-compression';
import { InvoiceDetailResponse } from "../../models/response/invoice/invoice-detail-response copy";
import { InvoiceDefaultResponse } from "../../models/response/invoice/invoice-default-response";
import { InvoiceStore } from "app/core/stores/invoice.store";
declare var $: any;

@Injectable({
    providedIn: 'root'
})
export class InvoiceEditorService implements IInvoiceEditor {
    private invoices: Array<InvoiceObject>;
    private categories: Array<InvoiceCategory>;
    private frames: Array<Frame>;
    private bgs: Array<Background>;
    private invoiceObject!: IInvoiceCore;
    private groupedStorageData: any = {};
    private eventListeners: Map<string, { element: HTMLElement | JQuery, event: string, handler: EventListenerOrEventListenerObject }> = new Map();
    private invoiceService = inject(InvoiceService);
    private authService = inject(AuthService);
    formatNumberValue: string = 'vn';
    isRemoveInforSection: boolean;
    formatClass: string = ''
    isCheckFormat: string = '0'
    selectedAccordion: any;
    apiUrl = "https://localhost:44374";
    groupData: any;
    formatData: any;
    itemSeller: any = []
    itemBuyer: any = []
    itemFooter: any = []
    itemHeader: any = []
    itemGoods: any = []
    itemInfo: any = []
    itemSignature: any = []
    groupItems$: Observable<any>;
    invoiceResponse!: InvoiceDetailResponse;
    idsHidden: any = [];
    hiddenIds = idHidden

    constructor(
        private readonly groupItem1: GroupItemStore,
        private readonly utilManager: UtilManager,
        private invoiceBusiness: InvoiceBussiness,
        private notificationService: NotificationService,
        private invoiceStore:InvoiceStore,
        @Inject(LoadingService) private loadingService: LoadingService
    ) {
        this.groupItems$ = this.groupItem1.groupItems$;
        this.invoices = [];
        this.frames = [];
        this.bgs = [];
        this.categories = []
        this.groupedStorageData = {};
        this.isRemoveInforSection = false;
        this.groupData = [];
        this.selectedAccordion = [];
        this.init();
    }
    getIdhidden() {
        return this.idsHidden;
    }

    init() {
        this.initializeData();
    }

    //hàm khởi tạo data
    private initializeData(): void {
        const _this = this;
        function getDataFromStore() {
            _this.groupItems$.subscribe(data => {
                _this.itemSeller = data.itemSeller;
                _this.itemBuyer = data.itemBuyer;
                _this.itemFooter = data.itemFooter;
                _this.itemHeader = data.itemHeader;
                _this.itemGoods = data.itemGoods;
                _this.itemInfo = data.itemInfo;
                _this.itemSignature = data.itemSign;
            });

        }
        let dataFake = DataFake.getInstance();
        this.bgs = dataFake.getBackgrounds();
        this.frames = dataFake.getFrames();
        this.categories = dataFake.getCategories();
        getDataFromStore();
    }

    async load(response: InvoiceDetailResponse) {
        let invoiceId = response.userInvoice?.Id;

        if (invoiceId) {
            this.invoiceResponse = response;
            await this.loadChiTietHoaDon(response);

            getCurrentFormatNumber().then((value) => {
                if (value == "nb-vn") {
                    this.isCheckFormat = "vn";
                } else if (value == "nb-eu") {
                    this.isCheckFormat = "en";
                }
            });

        }
    }



    activeSection(option: OutputAccordion): void {
        function createResourceForAccordion(option?: OutputAccordion, headerInvoice?: string, invoice?: any) {
            invoice.removeLogoEvent();
            invoice.removeActiveBlock();

            if (option?.id === 'logo') {
                if (option.isActive) {
                    invoice.activeLogo();
                    invoice.autoClickLogo();
                    invoice.activeBlockByAccordion(headerInvoice, true);
                }
            }
            if (option?.id === 'bg') {
                if (option.isActive && option.idBg !== '-1') {
                    invoice.activeBg();
                } else {
                    invoice.destroyBg();
                }
            } else {
                invoice.destroyBg();
            }
        }

        function _findIdFirstTr(): string | undefined {
            return $("tr.tr-invoice").first().attr('id');
        }
        const headerInvoice = _findIdFirstTr();
        const invoice = this.initInvoice();

        invoice.removeAllEventsAndActiveRows(true);
        createResourceForAccordion(option, headerInvoice, invoice);
    }

    processEventEditorTitle(option: OutputAccordion): void {
        const invoice = this.initInvoice();

        if (option.id && option.isActive) {
            this.invoiceBusiness.stackActiveRow(
                selectedTitle,
                () => invoice.removeAllEventsAndActiveRows(true),
                (block: string) => invoice.activeBlockByAccordion(block, false),
                option,
                invoice
            );
        } else {
            invoice.removeActiveBlock();
            invoice.removeAllEventsAndActiveRows(true);
        }


        if (option.id == "seller-invoice" && option.isActive) {
            this.handleSortSellerSection();
        } else {
            this.invoiceBusiness.destroySortable("accordion-child-content-02");
        }

        if (option.id == "buyer-invoice" && option.isActive) {
            this.handleSortBuyerSection();
        } else {
            this.invoiceBusiness.destroySortable("accordion-child-content-03");
        }

        if (option.id == "good-invoice" && option.isActive) {
            this.handleSortGoodsSection();
        } else {
            this.invoiceBusiness.destroySortable("accordion-child-content-04");
        }

        if (option.id == "footer-invoice" && option.isActive) {
            this.handleSortFooterSection();
        } else {
            this.invoiceBusiness.destroySortable("accordion-child-content-07");
        }
    }

    processEventEditorContent(option: OutputAccordion): void {
        var editor = option;
        const invoice = this.initInvoice();

        if (editor.idContent != '' && editor.isActive == true) {

            invoice.activeRowByAccordion(editor.idContent!);
        }

        if (editor.idContent == '-1' || editor.isActive == false) {

            invoice.removeAllEventsAndActiveRows(false);
        }
    }


    initInvoice(): IInvoiceCore {
        //hàm init invoice object 
        const options = {
            mainBlockClass: '.tr-invoice',
            selector: '#invoice-01',
            logoId: '#acman_image_logo',
            iconLogoResizeClass: '#grip-01',
            iconBgResizeClass: '#grip-02',
            frameClass: '.border_frame',
            bgClass: '.bgBox',
            contentClass: '.boxLarge',
            dataMap: this.groupedStorageData,
        };

        if (!this.invoiceObject) {
            this.invoiceObject = Invoice.getInstance(options);
        }
        return this.invoiceObject;
    }

    /**staring edtor change */
    //hàm nhóm tách chỉ tiêu
    groupItem(selectedIds: Set<number>, option: string, groupedReorderId?: string, groupedDefaultId?: string) {
        const _this = this;

        function removeSelectedTd(items: any) {
            // var result = splitSetToArray(items);
            // result = result.slice(1)
            items.forEach((item: any) => {
                // Correct selector with proper syntax for data attribute
                const card = $(`tr[data-target="${item}"]`).length
                    ? $(`tr[data-target="${item}"]`)
                    : ($(`#${item}`).parent('td').length
                        ? $(`#${item}`).closest('td')
                        : $(`#${item}`));

                card.remove();
            });
        }

        function generateDataIdNotSort(items: any) {
            return Array.from(items).join('+');
        }

        function splitSetToArray(items: any) {
            const result: Array<any> = [];

            items.forEach((item: any) => {
                result.push(item);
            });

            return result;
        }

        function getTd(result: any[]): string {
            let htmlString = '';

            result.forEach((item: any) => {
                const element = $(`#${item}`);
                if (element.length === 0) {
                    console.warn(`Element with ID ${item} not found.`);
                    return;
                }

                // Check if the element has a parent `td` element
                let card: any = element.closest('td');
                if (card.length === 0) {
                    console.warn(`No parent <td> found for element with ID ${item}.`);
                    return;
                }

                // Locate matching `td` using `data-target`
                const tdLayout = $(`td[data-target="${item}"]`);
                if (tdLayout.length > 0 && !card.is(tdLayout)) {
                    card = tdLayout;
                }

                // Append the outerHTML of the card to the HTML string
                const outerHTML = card.prop('outerHTML');
                if (outerHTML) {
                    htmlString += outerHTML;
                } else {
                    console.warn(`Failed to retrieve outerHTML for <td> related to element with ID ${item}.`);
                }

            });

            return htmlString;
        }

        function generateTr(items: any) {
            let htmlString = '';
            items.forEach((item: any) => {
                var card: any = $(`#${item}`).parent('td').length;
                if (card) {
                    var tdNoLayout = $(`#${item}`).closest('td');
                    var tdLayout = $('td[data-target="' + item + '"]');
                    if (tdNoLayout.is(tdLayout)) {

                        card = tdNoLayout;
                    } else {
                        card = tdLayout;
                    }

                }
                const rowLayout =
                    `<tr data-target="${item}">
                    <td colspan="3">
                        <table>
                            <tbody>
                                <tr>
                                   ${card.prop('outerHTML')}
                                </tr>
                            </tbody>
                        </table>
                        </td>
                    </tr>
                    `
                htmlString += rowLayout
            });

            return htmlString;
        }

        function sortExpression(expression: any) {
            // Tách các phần tử bằng dấu '+'
            let terms = expression.split("+");

            // Sắp xếp các phần tử
            terms = terms.sort((a: any, b: any) => {
                // So sánh chuỗi bằng thứ tự bảng chữ cái
                return a.localeCompare(b);
            });

            // Ghép lại các phần tử với dấu '+'
            return terms.join("+");
        }

        function changeStorage(event: any, items: any, dataId: any, dataIdUnSort: any, currentSection: any) {
            // ungroup event  Set(2) {'iv_lb_46', 'iv_lb_44'}  items  iv_lb_46+iv_lb_44  dataa id unsort
            const tachCong = dataId.split("+");
            let flatItems = tachCong.flatMap((phan: any) => phan.split("-"));
            const invoiceId = _this.utilManager.getInvoiceId(); // Lấy phần tử cuối

            const rawStorageData = CusStorageManager.getFromSessionStorage(invoiceId + '-main-storage');
            const storageData = rawStorageData ? JSON.parse(rawStorageData) : {};

            if (event == 'group') {
                //lấy data ở storage rồi
                //dựa vào accordion đang active rồi ta tim cho nhanh
                //ta có dataId ròi từ đó ta có tách chuỗi ra rồi lặp từng thằng 1 rồi ta cập nhật group của nó
                //iv_lb_1-iv_lb_2+iv_lb_3-iv_lb_4

                // const flatItems = Array.from(items).flatMap((item: any) => item.split('-'));


                // const cardMain= flatItems[0].
                //thực hiện tìm key card-main để phục vụ cho tìm kiếm nhanh nữa



                var keyData = '';
                switch (currentSection) {
                    case 'seller-invoice':
                        keyData = 'sellerInvoice'
                        break;
                    case 'buyer-invoice':
                        keyData = 'buyerInvoice'
                        break;
                    default:
                        break;
                }

                if (!storageData || !storageData[keyData]) {
                    console.warn(`Không tìm thấy dữ liệu cho khu vực ${keyData} trong storage`);
                    return;
                }

                const dataSection = storageData[keyData];
                let updatedCount = 0;
                const groupedItems: Array<any> = [];
                let firstItemIndex = Number.MAX_VALUE;

                const flatItemsMap = new Map(flatItems.map((itemId: any, index: number) => [itemId, index]));

                // Tìm và cập nhật `updatedText` trong mảng
                dataSection.forEach((item: any, index: number) => {
                    if (flatItems.includes(item.elementId)) {
                        const newIndex: any = flatItemsMap.get(item.elementId);
                        item.grouped = dataId;
                        updatedCount++;
                        groupedItems.push({ ...item, newIndex: newIndex });
                        // firstItemIndex = Math.min(firstItemIndex, index);
                    }
                    if (item.elementId == flatItems[0]) {
                        firstItemIndex = index;
                    }
                });


                // Sắp xếp lại các item trong nhóm
                const groupedItemsResult = groupedItems
                    .sort((a: any, b: any) => {
                        const aValue: any = flatItemsMap.get(a.elementId) ?? 0; // Default to 0 if `a.id` is not found
                        const bValue: any = flatItemsMap.get(b.elementId) ?? 0; // Default to 0 if `b.id` is not found
                        return aValue - bValue;
                    });


                //thực hiện gộp các item lại sau cái phần tử chọn đầu tiên 
                // Loại bỏ các item đã được chọn khỏi dataSection

                // Tách các phần tử chưa được grouped tính từ `firstItemIndex`
                const ungroupedBefore = dataSection.slice(0, firstItemIndex).filter((item: any) => !flatItems.includes(item.elementId));
                const ungroupedAfter = dataSection.slice(firstItemIndex).filter((item: any) => !flatItems.includes(item.elementId));

                // Ghép lại mảng
                const result = [...ungroupedBefore, ...groupedItemsResult, ...ungroupedAfter];


                // Cập nhật lại storageData
                storageData[keyData] = result;


                //ta nên sắp xép thứ tự của item theo thứ tự chọn của accordion nữa nhá

                if (updatedCount > 0) {
                    // Lưu lại sessionStorage sau khi cập nhật
                    CusStorageManager.saveToSessionStorage(invoiceId + '-main-storage', storageData);
                }

            } else if (event == 'ungroup') {
                // Lấy dữ liệu từ storage
                const firstElement = [...items][0];
                const secondElement = [...items][1];

                if (firstElement === 'iv_lb_31' || secondElement == 'iv_lb_31') {
                    // Tìm chỉ số của phần tử cần thêm ID vào
                    const index = flatItems.findIndex((item: any) => item === 'iv_lb_31');

                    if (index !== -1) {
                        // Thêm ID vào sau phần tử đó
                        flatItems.splice(index + 1, 0, 'new_id'); // 'new_id' là ID bạn muốn thêm
                    }
                }


                let keyData = '';
                switch (currentSection) {
                    case 'seller-invoice':
                        keyData = 'sellerInvoice';
                        break;
                    case 'buyer-invoice':
                        keyData = 'buyerInvoice';
                        break;
                    default:
                        return;
                }

                // Kiểm tra dữ liệu trong storage
                if (!storageData || !storageData[keyData]) {
                    console.warn(`Không tìm thấy dữ liệu cho khu vực ${keyData} trong storage`);
                    return;
                }

                const dataSection = storageData[keyData];

                // Tạo một bản đồ từ `flatItems`
                const flatItemsMap = new Map(flatItems.map((itemId: any, index: number) => [itemId, index]));


                // Gắn giá trị `grouped` và tính toán `newIndex`
                const reorderedDataSection = dataSection.map((item: any) => {
                    if (flatItemsMap.has(item.elementId)) {
                        const newIndex: any = flatItemsMap.get(item.elementId);
                        const grouped = (newIndex % 2 === 0) ? item.elementId : ''; // Logic grouped
                        delete item.groupSortId; // Xóa trường groupedSort nếu tồn tại
                        return { ...item, newIndex, grouped }; // Thêm thuộc tính `newIndex` tạm thời
                    }
                    return { ...item, newIndex: Infinity }; // Item không thuộc `flatItems`, đặt Infinity để không thay đổi vị trí
                });


                // Sắp xếp lại các item trong nhóm
                const ungroupedItems = reorderedDataSection
                    .filter((item: any) => flatItemsMap.has(item.elementId))
                    .sort((a: any, b: any) => {
                        const aValue: any = flatItemsMap.get(a.elementId) ?? 0; // Default to 0 if `a.id` is not found
                        const bValue: any = flatItemsMap.get(b.elementId) ?? 0; // Default to 0 if `b.id` is not found
                        return aValue - bValue;
                    });


                // Lấy vị trí của item đầu tiên (`flatItems[0]`) trong `dataSection`
                const firstItemIndex = reorderedDataSection.findIndex((item: any) => item.elementId === flatItems[0]);

                let smallestIndexItem: any = null;

                reorderedDataSection.forEach((item: any, index: any) => {
                    // Kiểm tra nếu item có ID nằm trong selectedItemIds
                    if (flatItemsMap.has(item.elementId)) {
                        if (!smallestIndexItem || index < smallestIndexItem.index) {
                            smallestIndexItem = { id: item.elementId, index: index }; // Cập nhật phần tử có index nhỏ nhất
                        }
                    }
                });

                if (smallestIndexItem == null) {
                    console.warn('Không tìm thấy item đầu tiên trong dataSection');
                    return;
                }



                // Kết hợp mảng: chèn `ungroupedItems` ngay sau `firstItemIndex`
                const finalDataSection = [
                    ...reorderedDataSection.slice(0, smallestIndexItem.index), // Các item trước và bao gồm item đầu tiên
                    ...ungroupedItems, // Các item đã ungroup
                    ...reorderedDataSection.slice(smallestIndexItem.index + 1).filter((item: any) => !flatItemsMap.has(item.elementId)) // Các item khác
                ];

                // Xóa thuộc tính tạm thời `newIndex` và `grouped`
                const cleanedDataSection = finalDataSection.map(({ newIndex, ...rest }) => rest);

                // Gán lại dữ liệu mới vào `storageData`
                storageData[keyData] = cleanedDataSection;

                // Lưu lại sessionStorage sau khi cập nhật
                CusStorageManager.saveToSessionStorage(invoiceId + '-main-storage', storageData);
            }
        }

        function findPrevTr(id: any, ids: any) {
            const trWithDataTarget1 = $(`tr[data-target="${id}"]`);

            if (trWithDataTarget1.length) {
                const prevTr = trWithDataTarget1.prev('tr');

                const trData = prevTr.data('target');
                if (prevTr.length && !ids.includes(trData)) {

                    return prevTr;
                }
            }
            return null;
        }

        function findPrevTrInArray(ids: any, layoutSelected: any) {
            //thực hiện kiểm tra xem ids đầu tiên có phải là nằm ở vị trí đầu tiên không
            const rawStorageData = CusStorageManager.getFromSessionStorage(_this.utilManager.getInvoiceId() + '-main-storage');
            const data = rawStorageData ? JSON.parse(rawStorageData) : {};
            if (layoutSelected == '#tableSeller') {
                //lấy khu vực data từ storage rồi kiểm tra
                const section = data['sellerInvoice'];
                const isFirst = section.findIndex((item: any) => item.elementId == ids[0]);

                if (isFirst == 0) {
                    return null;
                }

            } else if (layoutSelected == '#tableBuyer') {
                //lấy khu vực data từ storage rồi kiểm tra
                const section = data['buyerInvoice'];
                const isFirst = section.findIndex((item: any) => item.elementId == ids[0]);

                if (isFirst == 0) {
                    return null;
                }
            }

            for (let id of ids) {
                const prevTr = findPrevTr(id, ids);
                if (prevTr) {
                    return prevTr;
                }
            }
            return null;
        }

        // thực hiện group and ungroup
        const layout = {
            'seller': '#tableSeller',
            'buyer': '#tableBuyer',
        }

        const items = selectedIds;



        var result = splitSetToArray(items);


        const trWithDataTarget1 = $(`tr[data-target="${result[0]}"]`);

        // if (result.includes('iv_lb_31')) {
        //     const index = result.indexOf('iv_lb_31'); // Lấy vị trí của phần tử
        //     result.splice(index + 1, 0, 'new_item'); // Thêm 'new_item' vào sau 'iv_lb_31'
        // }

        const backgroundActive = $(".background-active");
        let currentSection = '';
        var layoutSelected = '';
        if (backgroundActive) {
            const id = backgroundActive.attr('id');
            if (id == 'sellerInvoivce') {
                layoutSelected = layout.seller;
                currentSection = 'seller-invoice'

            } else if (id == 'buyerInvoice') {
                layoutSelected = layout.buyer;
                currentSection = 'buyer-invoice'
            } else {
                currentSection = 'seller-invoice'
                layoutSelected = layout.seller;
            }
        }
        // về sau động chỗ này nhé dựa vào section đang active nhé
        const tableLayout = $(`${layoutSelected} `).find('tbody:first')


        const dataIdUnSort = generateDataIdNotSort(items);
        let invoice = this.initInvoice();
        if (option == 'group') {
            //xử lý left side 
            // const dataId = generateDataId(items, false);

            //xử lý right side
            const gettds = getTd(result);

            const rowLayout =
                `<tr data-target="${groupedDefaultId}">
                <td colspan="3">
                    <table width="100%">
                        <tbody>
                            <tr>
                                 ${gettds}
                            </tr>
                        </tbody>
                    </table>
                </td>
            </tr>
            `

            if (trWithDataTarget1.length) {

                const prevTr = findPrevTrInArray(result, layoutSelected);

                removeSelectedTd(result);

                if (prevTr) {
                    prevTr.after(rowLayout);
                } else {
                    tableLayout.prepend(rowLayout);
                }


                let uiOptions: OutputAccordion = { id: currentSection, isActive: false, idBg: '', idContent: '-1' };

                this.invoiceBusiness.stackActiveRow(
                    selectedTitle,
                    () => invoice.removeAllEventsAndActiveRows(true),
                    (block: string) => invoice.activeBlockByAccordion(block, false, false),
                    // ()=>{},
                    uiOptions,
                    invoice
                );
                invoice.addResizeToSpecificTd(result);
                // thực hiện thay đổi group vào localstorage
                changeStorage('group', items, groupedDefaultId, dataIdUnSort, currentSection);

                return;
            }


        }


        if (option == 'ungroup') {
            //xử lý left side


            // const dataId = generateDataId(items, true);
            // let itemRemoved1 = '';
            // const { filteredGroup, itemRemoved } = filterItemOut(this.groupData, groupedId);
            // itemRemoved1 = itemRemoved;


            //xử lý right side

            /**
             * tìm từng phần tử trong group ở left side ta tạo tr ròi append nó vào
             * 
             */
            invoice.removeResizeTd(result);
            const trs = generateTr(result);
            // console.log($(`tr[data-target="${groupedId}"]`), ' sđsksk ', groupedId, ' groupedid');

            $(`tr[data-target="${groupedDefaultId}"]`).replaceWith(trs)

            let uiOptions: OutputAccordion = { id: currentSection, isActive: false, idBg: '', idContent: '-1' };
            //lưu lại các item trong group đẻ kiểm tra về sau khi mà ấn ungroup

            this.invoiceBusiness.stackActiveRow(
                selectedTitle,
                () => invoice.removeAllEventsAndActiveRows(true),
                // (block: string) => invoice.activeBlockByAccordion(block, false),
                () => { },
                uiOptions,
                invoice
            );
            // thực hiện thay đổi group vào localstorage
            changeStorage('ungroup', items, groupedReorderId, dataIdUnSort, currentSection);

            return;
        }
    }

    async print(invoiceId:string) {

         this.invoiceStore.printInvoice(invoiceId);
    }

    async saveFile() {
        this.loadingService.show();
        let logoItem: any = null;

        const _this = this;
        function parseCSS(cssString: string): Record<string, Record<string, string>> {
            const cssRules: Record<string, Record<string, string>> = {};
            const ruleRegex = /([^{}]+)\s*{\s*([^}]+)\s*}/g; // Match selectors and blocks
            let match;

            try {
                while ((match = ruleRegex.exec(cssString)) !== null) {
                    const selector = match[1]?.trim();
                    const properties = match[2]?.trim();


                    if (selector && properties) {
                        cssRules[selector] = parseProperties(properties);
                    } else {
                        console.warn(
                            `Skipping invalid rule: Selector or properties missing in "${cssString}"`
                        );
                    }
                }
            } catch (error) {
                console.error(
                    `Error parsing CSS string: "${cssString}". Error:`,
                    error
                );
            }

            return cssRules;
        }

        function parseProperties(propertiesString: string): Record<string, string> {
            const properties: Record<string, string> = {};

            // Regex khớp từng khai báo CSS: key: value;
            const regex = /([\w-]+)\s*:\s*((?:[^;"']|"[^"]*"|'[^']*')+)(?=;|$)/g;
            let match;

            while ((match = regex.exec(propertiesString)) !== null) {
                const key = match[1]?.trim();
                const value = match[2]?.trim();

                if (key && value) {
                    properties[key] = value;
                } else {
                    console.warn(`⚠️ Invalid property in: "${match[0]}"`);
                }
            }

            return properties;
        }


        function stringifyCSS(cssRules: Record<string, Record<string, string>>): string {
            return Object.entries(cssRules)
                .map(([selector, properties]) => {
                    const props = Object.entries(properties)
                        .map(([key, value]) => `${key}: ${value};`)
                        .join(' ');
                    return `${selector} { ${props} }`;
                })
                .join('\n');
        }


        function mergeCSS(oldCSS: string, newCSS: string): any {
            let oldRules = parseCSS(oldCSS);
            let newRules = parseCSS(newCSS);

            Object.entries(newRules).forEach(([selector, properties]) => {
                if (!oldRules[selector]) {
                    oldRules[selector] = properties;  // Add new selector if it doesn't exist
                } else {
                    // Overwrite or add properties
                    if (typeof properties === 'object' && properties !== null) {
                        // Iterate over properties and merge
                        Object.entries(properties).forEach(([key, value]) => {
                            oldRules[selector][key] = value;  // Merge properties
                        });
                    } else {
                        console.log('Not an object');
                        oldRules[selector] = properties;  // If not an object, just overwrite
                    }
                }
            });
            return stringifyCSS(oldRules);
        }



        function saveStyles(xslRequest: any): string | null {
            // Iterate through all child elements within the scope
            //font-family, font-size, color, bold,italic,underline,format number, ishidden=language
            const scopeElement = document.querySelector('#main-invoice')?.cloneNode(true) as HTMLElement;;
            if (!scopeElement) {
                console.warn('No scope element found with ID #main-invoice.');
                return null;
            }

            const styles: Record<string, string> = {};

            // Iterate through all child elements within the scope
            scopeElement.querySelectorAll('*').forEach((el: any) => {
                const dataTarget = el.getAttribute('data-target'); // Get data-target attribute

                // Xoá custom CSS variables nếu là bg-background hoặc frame_border
                if (el.id === "bg-background") {
                    el.style.removeProperty('--background-bg');
                } else if (el.id === "frame_border") {
                    el.style.removeProperty('--background-frame');
                } else if (el.id == 'wrapp-image') {
                    logoItem = el;
                } else if (el.id == 'acman_image_logo') {
                    return;
                }

                const inlineStyle = el.getAttribute('style'); // Get updated inline style (sau khi xóa)
                if (inlineStyle) {
                    // Tạo selector theo tagName + id + data-target (nếu có)
                    const selector = el.tagName.toLowerCase()
                        + (el.id ? `#${el.id}` : '')
                        + (dataTarget ? `[data-target="${dataTarget}"]` : '');

                    styles[selector] = inlineStyle;
                }
            });
            // console.log('styles ', styles);
            var classFormat = ['nb-eu', 'nb-vn'];
            // Append styles based on the current format
            if (_this.isCheckFormat === 'vn') {
                styles[`.${classFormat[0]}`] = 'display: none;';
                styles[`.${classFormat[1]}`] = 'display: inline-block;';
            } else if (_this.isCheckFormat === 'en') {
                styles[`.${classFormat[1]}`] = 'display: none;';
                styles[`.${classFormat[0]}`] = 'display: inline-block;';
            }


            const newSet = new Set();
            // Convert styles object into CSS string
            let dynamicCSS = Object.entries(styles)
                .filter(([selector]) => {
                    // Filter out duplicate selectors by checking the Set
                    if (!newSet.has(selector)) {
                        newSet.add(selector);
                        return true;
                    }
                    return false; // Exclude duplicates
                })
                .map(([selector, style]) => {
                    return `${selector} { ${style} }`; // Format as CSS rule
                })
                .join('\n');

            // Add any additional dynamic CSS, such as format number styles
            // dynamicCSS += changeFormatNumber(dynamicCSS);
            // changeFormatNumber(dynamicCSS);
            // console.log('dynamicCSS ', dynamicCSS);

            // Retrieve XSL content
            let updatedXSL = xslRequest.responseText || '';

            if (!updatedXSL) {
                console.error('No XSL content found in the request.');
                return null;
            }

            // Check for an existing <style> tag and append or create a new one
            const styleTagRegex = /<style.*?>([\s\S]*?)<\/style>/;
            const existingStyleMatch = updatedXSL.match(styleTagRegex);

            if (existingStyleMatch) {
                // Append new CSS to the existing styles
                const existingCSS = existingStyleMatch[1];
                const commentIndex = existingCSS.indexOf('/* section new styles */');

                const firstCss = existingCSS.substring(0, commentIndex);
                let mergedCSS: any = '';
                // Kiểm tra xem có comment <!-- section new styles --> trong nội dung của thẻ <style> không

                //MERGE CSS
                if (commentIndex !== -1) {
                    // Nếu tìm thấy comment, lấy nội dung sau comment
                    const contentAfterComment = existingCSS.substring(commentIndex);
                    const cleanedContent = contentAfterComment.replace(/\/\*[^*]*\*\//g, '').trim();
                    if (contentAfterComment != undefined || contentAfterComment != null) {
                        // mergedCSS = mergeCSS(cleanedContent, dynamicCSS);
                        mergedCSS = mergeCSS(cleanedContent, dynamicCSS);
                    }
                }
                const stringKeyword = '/* section new styles */'
                const appendedCSS = `${firstCss}\n${stringKeyword}\n${mergedCSS}`;

                updatedXSL = updatedXSL.replace(styleTagRegex, `<style>${appendedCSS}</style>`);

            }
            else {
                // Add a new <style> tag if none exists
                updatedXSL += `<style>${dynamicCSS}</style>`;
            }

            return updatedXSL;
        }

        function findGroupDefaultContainingId(idGroupDefault: any, targetId: any) {
            for (let item of idGroupDefault) {
                if (item.includes(targetId)) {
                    return item; // Trả về phần tử đầu tiên tìm thấy
                }
            }
            return null; // Không tìm thấy
        }

        function changeFormatNumber(xmlDoc: any) {
            var classFormat = ['nb-eu', 'nb-vn'];

            // Check if the current format is 'vn' and return early if it is
            if (_this.isCheckFormat == 'vn') {

                xmlDoc += `.${classFormat[0]} { display: none; }`
                xmlDoc += `.${classFormat[1]} { display: block; }`
                // return xmlDoc;
            }
            else if (_this.isCheckFormat == 'en') {

                xmlDoc += `.${classFormat[1]} { display: none; }`
                xmlDoc += `.${classFormat[0]} { display: block; }`
                // return xmlDoc;
            }
        }

        function getBase64Size(base64String: string): number {
            if (!base64String) return 0;
            const base64Data = base64String.split(',')[1] || base64String;
            return base64Data.length; // Số byte của chuỗi base64
        }

        // Hàm đo kích thước Blob
        function getBlobSize(blob: Blob | null): number {
            return blob ? blob.size : 0;
        }

        function needsCompression(buffer: ArrayBuffer, maxSizeMB: number): boolean {
            const sizeInBytes = buffer.byteLength;
            const sizeInMB = sizeInBytes / (1024 * 1024); // Chuyển thành MB
            return sizeInMB > maxSizeMB;
        }

        function getUrlImage(className: string, keyStyle: string): string {
            const $element = $('.' + className);

            if ($element.length) {
                const element = $element[0];
                const styles = window.getComputedStyle(element);
                const backgroundFrameValue = styles.getPropertyValue('--' + keyStyle).trim();

                if (backgroundFrameValue) {
                    const urlMatch = backgroundFrameValue.match(/url\(['"]?([^'"]+)['"]?\)/);
                    const url = urlMatch ? urlMatch[1] : null;

                    if (url) {
                        return url;
                    }
                }
            }
            return ''
        }

        function blobToBase64(blob: Blob): Promise<string> {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.onerror = reject;
                reader.readAsDataURL(blob);
            });
        }

        async function zipImageFile(base64: string): Promise<string> {
            try {
                if (base64.length <= 0 || base64 == '' || base64 == undefined || base64.includes("https://")) {
                    return base64;
                }
                // Lấy phần nhị phân từ base64 (loại bỏ phần tiền tố "data:image/jpeg;base64,")
                const base64Data = base64.split(',')[1];
                const mimeType = base64.split(';')[0].split(':')[1] || 'image/jpeg'; // Lấy loại MIME

                // Chuyển base64 thành ArrayBuffer
                const binaryString = atob(base64Data);
                const len = binaryString.length;
                const buffer = new ArrayBuffer(len);
                const uint8Array = new Uint8Array(buffer);

                for (let i = 0; i < len; i++) {
                    uint8Array[i] = binaryString.charCodeAt(i);
                }

                // Tạo Blob từ ArrayBuffer để nén
                const blob = new Blob([buffer], { type: mimeType });

                // Nén hình ảnh bằng browser-image-compression (tùy chọn, nếu cần)
                const options = {
                    maxSizeMB: 1, // Kích thước tối đa sau khi nén (MB)
                    maxWidthOrHeight: 1920, // Kích thước tối đa chiều rộng hoặc chiều cao (pixel)
                    useWebWorker: true, // Sử dụng Web Worker để tăng hiệu suất
                    quality: 0.8 // Chất lượng hình ảnh (0.0 - 1.0, 0.8 là khá tốt)
                };

                let finalBuffer: ArrayBuffer;
                if (needsCompression(buffer, options.maxSizeMB)) { // Kiểm tra có cần nén không
                    const compressedFile = await imageCompression(blob as any, options);
                    const compressedArrayBuffer = await new Promise<ArrayBuffer>((resolve) => {
                        const reader = new FileReader();
                        reader.onload = () => resolve(reader.result as ArrayBuffer);
                        reader.readAsArrayBuffer(compressedFile);
                    });
                    finalBuffer = compressedArrayBuffer;
                } else {
                    finalBuffer = buffer; // Sử dụng buffer gốc nếu không cần nén
                }

                // Chuyển ArrayBuffer thành Blob để trả về
                const finalBlob = new Blob([finalBuffer], { type: mimeType });
                return await blobToBase64(finalBlob);
            } catch (error) {
                console.error('Lỗi khi nén hình ảnh:', error);
                return "";
            }
        }


        // * //mô tả cách đọc khi lưu lại vị trí vào file
        // * b1.ta đọc mảng data from storage lên
        // * b2.ta duyệt lần lượt theo thứ tự data rồi tìm item trong xsl mẫu tương ứng với tr theo mô hình sau
        // * ứng với từng khu vực phân biệt bởi id vd sellerArea, buyer area
        // .nếu item có group thì ta sẽ tìm tr[data-target] trong xsl mẫu
        // * .nêu item có group mà tìm không thấy tr[data-target] trong mẫu xsl thì có 2 th xảy ra
        // * 1. là item đó trước được group và thực tế nó bị tách ra thành 2 tr riêng biệt nên ta
        // * ->nên ta phải tìm td của id đó rồi tạo 1 tr mới vào rồi apend vào xsl mẫu
        // * 2. th 2 group có dấu cộng thì tìm từng thằng 1 trong xsl mẫu rồi append theo dạng col-6 4 vào xsl mẫu
        // * .nếu item không có group thì có hai th thứ nhất là
        // * 1.chính là bản dịch
        // * 2.là label nếu là label thì ta lấy tr của label đó rồi append vào ngay 
        // * 
        // * ===>sau tất cả đều phải check updatedText xem có không nếu có thì update lại thôi
        function saveChanges(xmlDoc: any) {
            type InvoiceKeys =
                | 'sellerInvoice'
                | 'buyerInvoice'
                | 'goodsInvoice'
                | 'signatureInvoice'
                | 'footerInvoice'
                | 'infoPayment'
                | 'headerInvoice';
            const invoiceId = _this.utilManager.getInvoiceId();
            // Retrieve data from sessionStorage
            const data = CusStorageManager.getFromSessionStorage(invoiceId + '-main-storage');

            const object: Record<InvoiceKeys, string> = {
                sellerInvoice: 'tableSeller',
                buyerInvoice: 'tableBuyer',
                goodsInvoice: 'goodsInvoice',
                signatureInvoice: 'table-signature',
                // xem xét lại
                footerInvoice: 'tableFooter',
                infoPayment: 'infoPayment',
                //xem xet lại
                headerInvoice: 'tableHeader'
            }
            if (data) {
                try {
                    const parsedData = typeof data === 'string' ? JSON.parse(data) : data;
                    const isGrouped = new Set();
                    const isDeleteTrGroup = new Set();


                    let dataTargets = Array.from(xmlDoc.querySelectorAll('tr.label'))
                        .map(row => (row as HTMLElement).getAttribute('data-target') || '')
                        .filter(target => target !== '');

                    const getGroupId: string[] = Array.from(xmlDoc.querySelectorAll('tr[data-target*="+"]'))
                        .map(row => (row as HTMLElement).getAttribute('data-target') || '')
                        .filter(target => target !== '');
                    let idGroupDefault = getGroupId ? getGroupId : [];


                    if (!Array.isArray(idGroupDefault)) {
                        idGroupDefault = [];
                    }

                    var isMainDefault: Array<any> = [];

                    if (idGroupDefault.length != 0) {
                        idGroupDefault.forEach((item: any) => {
                            const data = item.split('+').map((item: any) => item.split('-')[0]);
                            isMainDefault.push(...data);
                        })

                    }
                    const groupDefaultDeleted = new Set();
                    let isSawDate = false;

                    type ObjectKeys = keyof typeof object;

                    // Iterate through the parsed object
                    Object.entries(parsedData).forEach(([key, array]) => {
                        const tableTr = xmlDoc.querySelector(`#${CSS.escape(object[key as ObjectKeys])}`);
                        if (Array.isArray(array)) {
                            array.forEach((item, index) => {
                                if (item.grouped) {
                                    var group = item.grouped;

                                    const targetTr = xmlDoc.querySelector(`#${key} tr[data-target="${group}"]`);
                                    //tìm thấy group trong xsl file
                                    if (targetTr) {
                                        if (!isGrouped.has(group)) {
                                            tableTr.append(targetTr);
                                            // thay đổi xử lý thay đổi, mặc định là luôn xóa, giữ nguyên thì không xóa
                                            if (idGroupDefault.includes(group)) {
                                                idGroupDefault = idGroupDefault.filter((item: any) => item != group);
                                            }
                                            if (dataTargets.includes(group)) {
                                                dataTargets = dataTargets.filter((item: any) => item != group);
                                            }
                                        }
                                        isGrouped.add(group)
                                    }
                                    //có group nhưng mà không tìm thấy trong xsl file
                                    if (!targetTr) {
                                        //kiểm tra xem group có dấu cộng hay không để tạo layout phù hợp
                                        const isExistPlus = group.includes('+');
                                        if (isExistPlus) {
                                            if (!isGrouped.has(group)) {
                                                // Tách lấy phần đầu tiên của mỗi phần tử trong group
                                                const splited = group.split('+').map((item: any) => item.split('-')[0]);

                                                // Truy vấn các phần tử td
                                                const tdGrouped = splited
                                                    .map((item: any) => {

                                                        const td = xmlDoc.querySelector(`#${key} #${CSS.escape(object[key as ObjectKeys])} td[data-target="${item}"]`);
                                                        if (td) {
                                                            const trTarget = xmlDoc.querySelector(`tr[data-target="${item}"]`);
                                                            if (trTarget) {
                                                                trTarget.remove();
                                                            }
                                                            return td.outerHTML; // Trả về HTML của td
                                                        }
                                                        return ''; // Trả về chuỗi rỗng nếu không tìm thấy
                                                    })
                                                    .join('');

                                                if (!tdGrouped) {
                                                    console.warn(`Không tìm thấy thẻ <td> cho group: ${group}`);
                                                    return; // Dừng nếu không có phần tử td hợp lệ
                                                }

                                                // Tạo layout HTML mới
                                                const layout1 = `
                                                    <tr data-target="${group}">
                                                        <td colspan="3">
                                                            <table width="100%">
                                                                <tbody>
                                                                    <tr>
                                                                        ${tdGrouped}
                                                                    </tr>
                                                                </tbody>
                                                            </table>
                                                        </td>
                                                    </tr>
                                                `;

                                                // Đánh dấu group đã xử lý
                                                isGrouped.add(group);

                                                // Thêm layout mới vào bảng mà không dùng innerHTML +=
                                                tableTr.insertAdjacentHTML('beforeend', layout1);
                                            }
                                        }

                                        if (!isExistPlus) {
                                            // // Case: Item does is label
                                            if (item.isLabel) {
                                                // If it's a label, find the corresponding tr and append it
                                                const newLabel = `
                                                <tr style="position:relative;height:25px;" class="label" data-target="${item.elementId}">
                                                    <td data-target="${item.elementId}" class="labelNew" style="position:absolute;top:0px;display:inline;">
                                                    <font class="itemNormal row-content break-word label-font" id="${item.elementId}">
                                                       ${item.updatedTitle}
                                                    </font>
                                                    </td>
                                                </tr>`;
                                                tableTr.innerHTML += newLabel
                                            } else {
                                                var tdOld = xmlDoc.querySelector(`#${key} #${CSS.escape(object[key as ObjectKeys])} td[data-target="${item.elementId}"]`);

                                                const trOld = xmlDoc.querySelector(`tr[data-target*="${item.elementId}"]`);
                                                const attribute = trOld.getAttribute('data-target');



                                                if (tdOld) {
                                                    tdOld = tdOld.outerHTML;
                                                    isDeleteTrGroup.add(attribute);


                                                }

                                                const trNew = `
                                                <tr data-target="${item.elementId}">
                                                        <td colspan="3">
                                                            <table>
                                                                <tr>
                                                                    ${tdOld}
                                                                </tr>
                                                            </table>
                                                        </td>
                                                    </tr>
                                                `;
                                                tableTr.innerHTML += trNew;
                                            }
                                        }
                                    }


                                }

                                // xử lý trường hợp item no group
                                if (item.grouped == "") {
                                    //xử lý trường hợp là header invoice nữa
                                    if (key === 'headerInvoice') {
                                        // Tìm bảng header dựa trên ID
                                        const idSkip = ['iv_lb_976', 'iv_lb_13', 'iv_lb_14', 'iv_lb_15', 'iv_lb_16', 'iv_lb_101', 'iv_lb_102'];
                                        const spec = ['iv_lb_96'];
                                        const idDate = ['iv_lb_07', 'iv_lb_08', 'iv_lb_09', 'iv_lb_10', 'iv_lb_11', 'iv_lb_12']
                                        const tableHeader = xmlDoc.querySelector(`#${object[key]}`);

                                        // Tìm thẻ <font> với ID tương ứng
                                        var fontElement = xmlDoc.querySelector(`font#${item.elementId}`);



                                        // Kiểm tra nếu phần tử <font> tồn tại và có thẻ cha <div>
                                        var div = '';

                                        if (spec.includes(item.elementId)) {
                                            fontElement = xmlDoc.querySelector(`font[data-target="${item.elementId}"]`)
                                            div =
                                                fontElement.closest("section") ? fontElement.closest('section') : fontElement;

                                        }

                                        if (idDate.includes(item.elementId)) {
                                            if (fontElement) {
                                                // Tìm khối cha chứa phần tử font
                                                const xslChooseBlock = fontElement.closest('section');

                                                if (xslChooseBlock && !isSawDate) {
                                                    // Đánh dấu khối đã xử lý
                                                    isSawDate = true;
                                                    div = xslChooseBlock;
                                                }
                                            }
                                        }
                                        if (!idSkip.includes(item.elementId) && !idDate.includes(item.elementId) && !spec.includes(item.elementId)) {
                                            div =
                                                fontElement.parentElement && fontElement.parentElement.tagName === 'div' ? fontElement.closest('div') : fontElement;
                                        }

                                        if (div) {
                                            tableHeader.append(div)
                                        }
                                    }
                                    //no group nghĩa là các phần tử có thể là translate or là text default trong xsl mẫu thoi
                                    if (key == 'footerInvoice') {
                                        // Tìm bảng header dựa trên ID
                                        const tableHeader = xmlDoc.querySelector(`#${object[key]}`);

                                        const targetTr = xmlDoc.querySelector(`#${key} #${object[key]} tr[data-target="${item.elementId}"]`);

                                        if (targetTr) {
                                            tableHeader.append(targetTr)
                                        }
                                    }

                                    if (key == 'goodsInvoice') {
                                        const object = [
                                            'theadGoods', 'tbodyPosition', 'tbody-products'
                                        ]

                                        //xử lý sắp xếp column table here
                                        // Tìm bảng header dựa trên ID

                                        //gọi 3 tr chính của goods gồm id là theadGoods,tbodyPosition, class tbody-products để thwucj hiện sắp xếp các td trong tr

                                        //quy trình mình sẽ chỉ tìm
                                        //có nghĩa là 1 lần lăp khi gặp qua 1 item thì sắp xếp vị trí của nó luôn ở cả 3 khu vực
                                        const theadGoods = xmlDoc.querySelector(`#${object[0]}`);
                                        const tbodyPosition = xmlDoc.querySelector(`#${object[1]}`);
                                        const tbodyProduct = xmlDoc.querySelector(`.${object[2]}`);

                                        const theadRow = theadGoods.querySelector(`td[data-target="${item.elementId}"]`);
                                        const tbodyRow = tbodyPosition.querySelector(`td[data-target="${item.elementId}"]`);
                                        const tbodyProductsRow = tbodyProduct.querySelector(`td[data-target="${item.elementId}"]`);

                                        // Nếu tìm thấy tất cả các hàng, thêm chúng vào các vị trí đúng
                                        if (theadRow && tbodyRow && tbodyProductsRow) {
                                            // Sắp xếp lại bằng cách thêm hàng vào đúng vị trí
                                            theadGoods.appendChild(theadRow);
                                            tbodyPosition.appendChild(tbodyRow);
                                            tbodyProduct.appendChild(tbodyProductsRow);
                                        }
                                    }

                                }

                                //tất cả trường hợp nếu không có group hay là ungroup thì đều phải change text
                                if (item.updatedTitle && item.updatedTitle !== item.originalContent) {
                                    // Tìm phần tử <font> với id tương ứng
                                    const $fontItem = xmlDoc.querySelector(`#${key} font#${item.elementId}`);
                                    $fontItem.textContent = item.updatedTitle;
                                }

                                // check nếu mà item hiện tại bị tách ra or là gộp với cái khác thì đều xóa cái cũ đi
                                if (isMainDefault.includes(item.elementId)) {
                                    const isRemove = findGroupDefaultContainingId(idGroupDefault, item.elementId)

                                    if (isRemove != null) {
                                        //thực hiện tìm chính xác tr đó rồi xóa đi
                                        // const targetTr = xmlDoc.querySelector(`#${key} tr[data-target="${isRemove}"]`);
                                        if (!groupDefaultDeleted.has(isRemove)) {
                                            // targetTr.remove();
                                            groupDefaultDeleted.add(isRemove);
                                        }
                                    }
                                }

                            });
                        }
                    });

                    if (groupDefaultDeleted.size > 0) {
                        groupDefaultDeleted.forEach(item => {
                            const targetTr = xmlDoc.querySelector(`tr[data-target="${item}"]`);
                            if (targetTr) {
                                targetTr.remove();
                            }
                        })

                    }

                    if (isDeleteTrGroup.size > 0) {
                        isDeleteTrGroup.forEach(item => {
                            const targetTr = xmlDoc.querySelector(`tr[data-target="${item}"]`);
                            if (targetTr) {
                                targetTr.remove();
                            }
                        })

                    }
                    if (dataTargets.length > 0) {


                        dataTargets.forEach(item => {
                            const targetTr = xmlDoc.querySelector(`tr[data-target="${item}"]`);
                            if (targetTr) {
                                targetTr.remove();
                            }
                        })

                    }

                    //thực hiện lưu logo
                    // const imageURL = $(`#acman_image_logo`).attr('src');

                    if (logoItem.getAttribute('style') != undefined || logoItem.getAttribute('style') != null) {
                        xmlDoc.querySelector('#acman_image_logo').setAttribute('style', logoItem.getAttribute('style'));
                    }

                    // xmlDoc.querySelector('#acman_image_logo').setAttribute('src', imageURL);

                } catch (error) {
                    console.error('Error parsing the data:', error);
                }
            } else {
                console.error('No data found in sessionStorage.');
            }
        }

        function extractFileNameWithoutExtension(path: string): string {
            // Lấy phần sau dấu '/' cuối cùng
            const fileNameWithExt = path.substring(path.lastIndexOf('/') + 1);
            // Lấy phần trước dấu '.' đầu tiên
            const fileName = fileNameWithExt.substring(0, fileNameWithExt.indexOf('.'));
            return fileName;
        }

        //HANDLE SAVE FILE HERE
        //thực hien gui request to server
        let logoBase64: any = $("#acman_image_logo").attr('src');
        let frameBase64 = getUrlImage('border_frame', 'background-frame');
        let bgBase64 = getUrlImage('bgBox', 'background-bg');

        let logoAfterZip = await zipImageFile(logoBase64);
        let frameAfterZip = await zipImageFile(frameBase64);
        let bgAfterZip = await zipImageFile(bgBase64);



        const formatNumber = this.isCheckFormat
        // Lấy nội dung XSL từ API
        var xslRequest = new XMLHttpRequest();

        var invoiceId = this.utilManager.getInvoiceId();

        let xslUrl = this.apiUrl + "/api/v1/invoice/xml/" + "template" + `/${invoiceId}`;

        xslRequest.open('GET', xslUrl, true);
        const token = this.authService.getToken();
        xslRequest.setRequestHeader("Authorization", `Bearer ${token}`);

        xslRequest.onload = function () {
            if (xslRequest.status >= 200 && xslRequest.status < 400) {
                // // Lấy CSS động
                // Lấy phạm vi DOM cụ thể (ví dụ: từ #main-invoice trở vào)
                const updatedXSL = saveStyles(xslRequest);

                const parser = new DOMParser();
                if (updatedXSL == null) {
                    return;
                }
                const xmlDoc = parser.parseFromString(updatedXSL, "application/xml");


                saveChanges(xmlDoc);


                //ta convert ngược lại string from dome
                const serializer = new XMLSerializer();
                const updatedXMLString = serializer.serializeToString(xmlDoc);

                // Tạo file XSL từ nội dung đã chỉnh sửa
                const blob = new Blob([updatedXMLString], { type: 'application/xml' });

                let formData = new FormData();
                formData.append("userInvoiceId", invoiceId!);
                formData.append("backgroundUrl", bgAfterZip);
                formData.append("logoUrl", logoBase64);
                formData.append("frameUrl", frameAfterZip);
                formData.append("xslFile", blob, "template.xsl");


                //send api to the server
                _this.invoiceService.saveConfigInvoice(formData).subscribe({
                    next: (response) => {
                        _this.loadingService.hide();
                        _this.notificationService.showToast("Thông báo", "Lưu thành công", 'success');
                    },
                    error: (err) => {
                        _this.notificationService.showToast("Lỗi", "Lưu thất bại", 'error');
                    }
                });

            } else {
                console.error('Element with id "main-invoice" not found.');
            }
        }
        xslRequest.send();
    }

    deleteLabel(dataId: string): void {
        const _this = this;
        function deleteLabelStorage(id: any) {
            try {
                // Step 1: Find the active area
                const $activeArea = $('.background-active').length > 0 ? $('.background-active') : null;

                if (!$activeArea) {
                    console.warn('No active area found.');
                    return;
                }

                const dataIdArea = $activeArea.attr('id');

                // Step 2: Validate the active area
                const validAreas = ['sellerInvoice', 'buyerInvoice', 'footerInvoice'];
                if (!dataIdArea || !validAreas.includes(dataIdArea)) {
                    console.warn(`Invalid or missing area: ${dataIdArea}`);
                    return;
                }

                const invoiceId = _this.utilManager.getInvoiceId();
                // Step 3: Retrieve storage data
                const nameSection = `${invoiceId}-main-storage`;
                const rawStorageData = CusStorageManager.getFromSessionStorage(nameSection);
                const storageData = rawStorageData ? JSON.parse(rawStorageData) : {};

                if (!storageData[dataIdArea]) {
                    console.warn(`No data found for area: ${dataIdArea} in storage.`);
                    return;
                }

                // Step 4: Filter out the item by ID
                const filteredData = storageData[dataIdArea].filter((item: any) => item.elementId !== id);

                // Step 5: Update storage data if there are changes
                if (filteredData.length !== storageData[dataIdArea].length) {
                    storageData[dataIdArea] = filteredData;
                    CusStorageManager.saveToSessionStorage(nameSection, storageData);

                } else {
                    console.warn(`No item found with ID: ${id} in area: ${dataIdArea}.`);
                }
            } catch (error) {
                console.error('An error occurred in deleteLabelStorage:', error);
            }
        }

        //thực hiện tìm id trong mảng item seller rồi xóa đi
        //thực hiện xác định are activing rồi để tìm mảng data rõ ràng rồi thực hiện xóa đi
        //rồi update lại nhá
        const $active = $('.background-active');
        let currentData = ''
        let newData = []
        if ($active.length) {
            const idTableAppend = $active.attr('id');
            switch (idTableAppend) {
                case 'sellerInvoice':
                    currentData = "seller"
                    break;
                case 'buyerInvoice':
                    currentData = "buyer"
                    break;
                case 'footerInvoice':
                    currentData = "footer"
                    break;
                default:
                    return;
            }
        }

        if (currentData === "seller") {
            newData = this.itemSeller.filter((item: any) => {
                if (item.none && item.none[0].isLabel && item.none[0].elementId === dataId) {
                    return false; // Loại bỏ phần tử này
                }
                return true; // Giữ lại phần tử này
            });
            this.groupItem1.setItemSeller(newData)
        } else if (currentData == "buyer") {
            newData = this.itemBuyer.filter((item: any) => {
                if (item.none && item.none[0].isLabel && item.none[0].elementId === dataId) {
                    return false; // Loại bỏ phần tử này
                }
                return true; // Giữ lại phần tử này
            });
            this.groupItem1.setItemBuyer(newData)
        } else if (currentData == "footer") {
            newData = this.itemFooter.filter((item: any) => {
                if (item.none && item.none[0].isLabel && item.none[0].elementId === dataId) {
                    return false; // Loại bỏ phần tử này
                }
                return true; // Giữ lại phần tử này
            });
            this.groupItem1.setItemFooter(newData)
        }

        const $tr = $(`#${dataId}`).closest("tr");
        if ($tr.length > 0) {
            $tr.remove();
        }
        // this.invoiceObject.activeRow(this.getIdsLabelFromXsl());
        deleteLabelStorage(dataId);
    }

    addLabel(): void {
        const _this = this;
        const generatedIds = new Set();
        let invoice = this.initInvoice();
        function generateUniqueRandomId() {
            const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
            const idLength = 4; // Độ dài của ID
            let randomId;

            do {
                randomId = '';
                for (let i = 0; i < idLength; i++) {
                    const randomIndex = Math.floor(Math.random() * characters.length);
                    randomId += characters[randomIndex];
                }
            } while (generatedIds.has(randomId)); // Lặp lại nếu ID đã tồn tại

            generatedIds.add(randomId); // Lưu ID mới vào bộ lưu trữ
            return randomId;
        }

        function saveLabelToStorage(invoiceId?: string, newLabel?: any, idLabel?: string, areaSection?: string): void {
            try {
                // Step 1: Find the active area
                const $activeArea = $('.background-active');
                if ($activeArea.length === 0) {
                    console.warn('No active area found. Make sure an area is selected.');
                    return;
                }

                // Step 2: Determine the key corresponding to the active area
                const dataIdArea = $activeArea.attr('id');
                const validAreas = ['sellerInvoice', 'buyerInvoice', 'footerInvoice'];

                if (!dataIdArea || !validAreas.includes(dataIdArea)) {
                    console.warn(`Invalid or missing area: ${dataIdArea}`);
                    return;
                }

                // Step 3: Get storage data and initialize if necessary
                const nameSection = `${invoiceId}-main-storage`;
                const rawStorageData = CusStorageManager.getFromSessionStorage(nameSection);

                const storageData = rawStorageData ? JSON.parse(rawStorageData) : {};



                if (!storageData[dataIdArea]) {
                    storageData[dataIdArea] = [];
                }

                // Step 4: Create and append the new label object
                const newLabelObject = {
                    elementId: idLabel,
                    elementType: 'Label',
                    display: '',
                    originalContent: "Nhập tiêu đề",
                    updatedTitle: "",
                    grouped: idLabel,
                    isLabel: true,
                    dataTarget: "",
                    fontFamily: "",
                    fontSize: "",
                    fontColor: "",
                    fontWeight: "",
                    fontStyle: "",
                    textDecoration: "",
                    isHidden: false,
                    sectionArea: areaSection,
                    htmlType: ''
                }

                storageData[dataIdArea].push(newLabelObject);

                // Step 5: Save the updated storage data back to sessionStorage
                CusStorageManager.saveToSessionStorage(nameSection, storageData);
            } catch (error) {
                console.error('An error occurred while saving the label to storage:', error);
            }
        }

        function activeRowLabelAgain(idTableAppend: any) {
            invoice.activeRow(_this.invoiceBusiness.filterIdByAccordion(idTableAppend, _this.utilManager.getIdsLabelFromXsl().mainData));
        }
        function createLabelObject(idInput: string, sectionAreaInput: string) {
            return {
                none: [
                    {
                        elementId: idInput,
                        originalContent: "Nhập tiêu đề",
                        updatedTitle: "",
                        grouped: idInput,
                        isLabel: true,
                        dataTarget: "",
                        fontFamily: "",
                        fontSize: "",
                        fontColor: "",
                        fontWeight: "",
                        fontStyle: "",
                        textDecoration: "",
                        isHidden: false,
                        sectionArea: sectionAreaInput,
                        htmlType: "",
                        display: "",
                        elementType: "Label"
                    }
                ]
            }


        }


        var areaAppend: JQuery<HTMLElement>;
        let areaSection: string = '';
        //nhãn sẽ xử lý những sự kiện như sau
        /**
         * 1. là style
         * 2. xóa nhãn
         * 3. thêm mới nhãn
         * 4. sửa nhãn
         * 5. di chuyển quanh thằng cha của nó
         */

        //xử lý accordion left side
        /**
         * lấy mảng itemseller
         * rồi tạo object là none với data là label
         * rồi append vào mảng rồi cập nhật itemseller
         * bổ sung xự kiện remove label 
         */

        //xử lý right side tạo tr để append vào 

        //xử lý add label vào main-storage

        const idTableAppends = [
            'tableSeller',
            'tableBuyer',
            // 'tableFooter tbody'
        ];

        const $activeBlock = $('.background-active');
        if ($activeBlock.length) {
            const idTableAppend = $activeBlock.attr('id');
            var id = 'iv_lb_' + generateUniqueRandomId();

            switch (idTableAppend) {
                case 'sellerInvoice':
                    areaAppend = $activeBlock.find(`#${idTableAppends[0]}`);
                    areaSection = "seller";
                    break;
                case 'buyerInvoice':
                    areaAppend = $activeBlock.find(`#${idTableAppends[1]}`);
                    areaSection = "buyer";
                    break;
                // case 'footerInvoice':
                //     areaAppend = $activeBlock.find(`#${idTableAppends[2]}`);
                //     areaSection = "footer";
                //     break;
                default:
                    return;
            }

            //tạo span or p or tr > td để append vào area
            //tạo input để append vào leftside
            //     <div class="move-tool">
            //     <i class="fas fa-arrows-alt" style="font-size: 13px;"></i>
            // </div>
            let newData = [];
            if (areaSection == "seller") {
                newData = [...this.itemSeller, createLabelObject(id, "seller")]
                this.groupItem1.setItemSeller(newData);
            } else if (areaSection == "buyer") {
                newData = [...this.itemBuyer, createLabelObject(id, "buyer")]
                this.groupItem1.setItemBuyer(newData);
            } else if (areaSection == "footer") {
                newData = [...this.itemFooter, createLabelObject(id, "footer")]
                this.groupItem1.setItemFooter(newData);
            }

            const newLabel = `
            <tr style="position:relative;height:25px;" class="label" data-target="${id}">
                <td data-target="${id}" class="content-box labelNew" style="position:relative;top:0px;">
                <font class="itemNormal row-content break-word" id="${id}">
                    Nhập tiêu đề
                </font>
                </td>
            </tr>`;

            if (areaAppend != undefined || areaAppend != null) {

                areaAppend.append(newLabel);
                invoice.activeLabel(id);
                invoice.clickActiveLabel(idTableAppend);

                saveLabelToStorage(_this.utilManager.getInvoiceId(), newLabel, id, areaSection);
                activeRowLabelAgain(idTableAppend);

                // $('.label-input').off('input').on('input', (e: any) => this.changLabel(e, '1'));
            }
        } else {
            return;
        }

    }
    changLabel(e: any, k: any): void {
        const _this = this;


        function updateLabelStorage(id: any, newText: any, isLabelInput: any) {
            // Xác định khu vực của input đang thao tác
            var area: JQuery<HTMLElement>;

            if (isLabelInput) {
                area = $(`input.label-input[data-id="${id}"]`).closest('app-accordion-panel.card-main');
            } else {
                area = $(`input.customize-checkbox[data-id="${id}"]`).closest('app-accordion-panel.card-main');
            }
            const idArea = area.attr('id');

            let keyData = '';



            // Ánh xạ khu vực sang keyData
            switch (idArea) {
                case 'header-invoice':
                    keyData = 'headerInvoice';
                    break;
                case 'seller-invoice':
                    keyData = 'sellerInvoice';
                    break;
                case 'buyer-invoice':
                    keyData = 'buyerInvoice';
                    break;
                case 'good-invoice':
                    keyData = 'goodsInvoice';
                    break;
                case 'info-invoice':
                    keyData = 'infoPayment';
                    break;
                case 'sign-invoice':
                    keyData = 'signatureInvoice';
                    break;
                case 'footer-invoice':
                    keyData = 'footerInvoice';
                    break;
                default:
                    console.warn('Không xác định được khu vực của input');
                    return;
            }

            // Lấy dữ liệu từ sessionStorage dựa trên key khu vực

            const invoiceId = _this.utilManager.getInvoiceId();

            const nameSection = `${invoiceId}-main-storage`;

            const rawStorageData = CusStorageManager.getFromSessionStorage(nameSection);

            // Safely parse storage data or default to an empty object
            const storageData = rawStorageData ? JSON.parse(rawStorageData) : {};

            if (!storageData || !storageData[keyData]) {
                console.warn(`Không tìm thấy dữ liệu cho khu vực ${keyData} trong storage`);
                return;
            }

            const dataSection = storageData[keyData];
            let found = false;

            // Tìm và cập nhật `updatedText` trong mảng
            for (let item of dataSection) {
                if (item.elementId === id) {
                    item.updatedTitle = newText;
                    found = true;
                    break;
                }
            }
            changeLabelStore(keyData, id, newText);
            if (found) {
                // Lưu lại sessionStorage sau khi cập nhật
                CusStorageManager.saveToSessionStorage(nameSection, storageData);
            } else {
                console.warn(`Không tìm thấy nhãn với ID ${id} trong khu vực ${keyData}`);
            }
        }
        function changeLabelStore(keyData: string, id: string, newContent: string) {
            //lay du lieu hien tai roi
            //tim id trong man xon roi ta thuc hien change data thoi nhe

            const idMap = new Map<string, any>();
            let currentData = [];
            let currentKeyData = ''

            if (keyData == "sellerInvoice") {
                currentData = _this.itemSeller;
                currentKeyData = 'seller'
            } else if (keyData == "buyerInvoice") {
                currentData = _this.itemBuyer;
                currentKeyData = 'buyer'
            } else if (keyData == "goodsInvoice") {
                currentData = _this.itemGoods;
                currentKeyData = 'goods'
            } else if (keyData == "infoPayment") {
                currentData = _this.itemInfo;
                currentKeyData = "info"
            } else if (keyData == "signatureInvoice") {
                currentData = _this.itemSignature;
                currentKeyData = "sign"
            } else if (keyData == 'footerInvoice') {
                currentData = _this.itemFooter;
                currentKeyData = "footer"
            } else if (keyData == 'headerInvoice') {
                currentData = _this.itemHeader;
                currentKeyData = "header"

            }

            currentData.forEach((group: any) => {
                for (const key in group) {
                    if (Array.isArray(group[key])) {
                        group[key].forEach((item: any) => idMap.set(item.elementId, item));
                    }
                }
            });


            const item = idMap.get(id);
            if (item) {
                item.updatedTitle = newContent;
                if (currentKeyData == "seller") {
                    _this.groupItem1.setItemSeller(currentData);
                } else if (currentData == "buyer") {
                    _this.groupItem1.setItemBuyer(currentData);
                } else if (currentData == "header") {
                    _this.groupItem1.setItemHeader(currentData);
                } else if (currentData == "goods") {
                    _this.groupItem1.setItemGood(currentData);
                } else if (currentData == "info") {
                    _this.groupItem1.setItemInfo(currentData);
                } else if (currentData == "sign") {
                    _this.groupItem1.setItemSignature(currentData);
                } else if (currentData == "footer ") {
                    _this.groupItem1.setItemSignature(currentData);
                }
            }
        }

        const inputField = $(e.currentTarget);
        const newValue = inputField.val();
        const index = inputField.data('id');

        // if (k != null) {
        //     const $ac = $(`div[data-id="${index}"]`);
        //     const $title = $ac.find(".title-label-cus")
        //     $title.text(newValue);
        // }

        this.initInvoice().changeTextLabel(index, newValue);

        //thực hiện việc lưu lại updateText here
        updateLabelStorage(index, newValue, k);
    }
    addStyle(data: any, dataTool: string): void {
        const tool = dataTool;

        const value1 = (data != null) ? data : null;


        const activeItems = $('.activeText'); // Select elements with the 'activeText' class

        if (activeItems.length === 0) {

            return;
        }

        activeItems.each((index: number, item: any) => {
            const $item = $(item); // Wrap the current item in jQuery
            let $activeElement;

            // Determine the active element based on its type
            if ($item.is('div')) {
                $activeElement = $item.find('font').length ? $item.find('font') : null;
            } else if ($item.is('font')) {
                $activeElement = $item;
            } else {
                $activeElement = null;
            }

            if (!$activeElement || $activeElement.length === 0) {
                return; // Skip if no active element
            }

            // Apply styles based on the selected tool
            applyStyle(tool, value1, $activeElement);
        });

        /**
         * Apply style or toggle the style for the given tool.
         */
        function applyStyle(tool: string, value: any, $element: JQuery<HTMLElement>): void {
            if (!$element || $element.length === 0) return;


            switch (tool) {
                case 'bold':
                    toggleStyle('font-weight', '700', $element);
                    break;
                case 'italic':
                    toggleStyle('font-style', 'italic', $element);
                    break;
                case 'underline':
                    toggleStyle('text-decoration', 'underline', $element);
                    break;
                case 'font-family':
                    // let val =  value + " !important";
                    // console.log(val, ' val');
                    $element[0].style.setProperty("font-family", value, "important");

                    // $element.css('font-family',val);
                    break;
                case 'font-size':
                    $element.css('font-size', value + 'px');


                    break;
                default:
                    break;
            }
        }

        /**
         * Utility function to toggle styles: Bold, Italic, Underline.
         * Checks if the style is already applied; removes it if true, applies it otherwise.
         */
        function toggleStyle(styleProperty: string, styleValue: string, element: JQuery): void {
            const currentStyle = element.css(styleProperty);

            if (currentStyle && currentStyle.includes(styleValue)) {
                if (styleProperty === 'font-weight') {
                    element.css(styleProperty, '400'); // Reset font-weight to normal
                } else if (styleProperty === "text-decoration") {
                    element.css(styleProperty, "none"); // Bỏ gạch chân
                } else if (styleProperty === "font-style") {
                    element.css(styleProperty, "normal"); // Xóa inline style để giữ lại từ class
                } else {
                    element.css(styleProperty, ""); // Xóa style
                }
            } else {


                element.css(styleProperty, styleValue); // Apply the style
            }
        }
    }
    changeColorBg(): void {
        const _this = this;
        // Sử dụng spectrum để chọn màu
        $("#changeBgColor").spectrum({
            change: function (color: any) {
                // Kích hoạt khi người dùng chọn màu và xác nhận (sau khi dừng)
                _this.invoiceBusiness.changeBgColor(color, _this.initInvoice());
            },

            isClosePalletAfterChooseColor: true,
            showInput: true,
            togglePaletteOnly: true,
            cancelText: "",
            chooseText: "Chọn",
            preferredFormat: 'rgb',
            // showPalette: true,
            color: 'blanchedalmond',
            appendTo: '.spectrum-container',
            palette: [
                ["#000", "#444", "#666", "#999", "#ccc", "#eee", "#f3f3f3", "#fff"],
                ["#f00", "#f90", "#ff0", "#0f0", "#0ff", "#00f", "#90f", "#f0f"],
                ["#f4cccc", "#fce5cd", "#fff2cc", "#d9ead3", "#d0e0e3", "#cfe2f3", "#d9d2e9", "#ead1dc"],
                ["#ea9999", "#f9cb9c", "#ffe599", "#b6d7a8", "#a2c4c9", "#9fc5e8", "#b4a7d6", "#d5a6bd"],
                ["#e06666", "#f6b26b", "#ffd966", "#93c47d", "#76a5af", "#6fa8dc", "#8e7cc3", "#c27ba0"],
                ["#c00", "#e69138", "#f1c232", "#6aa84f", "#45818e", "#3d85c6", "#674ea7", "#a64d79"],
                ["#900", "#b45f06", "#bf9000", "#38761d", "#134f5c", "#0b5394", "#351c75", "#741b47"],
                ["#600", "#783f04", "#7f6000", "#274e13", "#0c343d", "#073763", "#20124d", "#4c1130"]
            ],
        });
    }
    changeColorFrame(): void {
        const _this = this;

        // Sử dụng spectrum để chọn màu
        $("#changeFrameColor").spectrum({
            change: function (color: any) {
                _this.invoiceBusiness.changeFrameColor(color, _this.initInvoice());
            },
            cancelText: "",
            chooseText: "Chọn",
            isClosePalletAfterChooseColor: true,
            showInput: true,
            togglePaletteOnly: true,
            preferredFormat: 'rgb',
            // showPalette: true,
            color: 'blanchedalmond',
            appendTo: '.spectrum-container',
            palette: [
                ["#000", "#444", "#666", "#999", "#ccc", "#eee", "#f3f3f3", "#fff"],
                ["#f00", "#f90", "#ff0", "#0f0", "#0ff", "#00f", "#90f", "#f0f"],
                ["#f4cccc", "#fce5cd", "#fff2cc", "#d9ead3", "#d0e0e3", "#cfe2f3", "#d9d2e9", "#ead1dc"],
                ["#ea9999", "#f9cb9c", "#ffe599", "#b6d7a8", "#a2c4c9", "#9fc5e8", "#b4a7d6", "#d5a6bd"],
                ["#e06666", "#f6b26b", "#ffd966", "#93c47d", "#76a5af", "#6fa8dc", "#8e7cc3", "#c27ba0"],
                ["#c00", "#e69138", "#f1c232", "#6aa84f", "#45818e", "#3d85c6", "#674ea7", "#a64d79"],
                ["#900", "#b45f06", "#bf9000", "#38761d", "#134f5c", "#0b5394", "#351c75", "#741b47"],
                ["#600", "#783f04", "#7f6000", "#274e13", "#0c343d", "#073763", "#20124d", "#4c1130"]
            ],
        });
    }
    changeColorText(): void {
        $("#changeColorText").spectrum({
            move: function (color: any) {
                let $activeElement: JQuery<HTMLElement>;
                const activeItem = $('.activeText');

                if (activeItem.length <= 0) {
                    return;
                }
                activeItem.each((index: number, element: any) => {
                    const item = $(element); // Dùng 'element' thay vì 'this'
                    // const item = $(this);
                    if (item.is('div')) {
                        const data = item.find('font').length ? item.find('font') : null;
                        if (data != null) {
                            $activeElement = data;
                        }
                    }
                    if (item.is('font')) {
                        $activeElement = item;
                    }
                    if (item.is('td')) {
                        $activeElement = item;
                    }
                    $activeElement.css('color', color.toString());
                }
                )

            },
            showPaletteOnly: true,
            color: 'blanchedalmond',
            appendTo: '.spectrum-container',
            palette: [
                // ["#f00", "#0f0", "#00f", "#ff0", "#0ff", "#f0f", "#000", "#fff"]
                ["#000", "#444", "#666", "#999", "#ccc", "#eee", "#f3f3f3", "#fff"],
                ["#f00", "#f90", "#ff0", "#0f0", "#0ff", "#00f", "#90f", "#f0f"],
                ["#f4cccc", "#fce5cd", "#fff2cc", "#d9ead3", "#d0e0e3", "#cfe2f3", "#d9d2e9", "#ead1dc"],
                ["#ea9999", "#f9cb9c", "#ffe599", "#b6d7a8", "#a2c4c9", "#9fc5e8", "#b4a7d6", "#d5a6bd"],
                ["#e06666", "#f6b26b", "#ffd966", "#93c47d", "#76a5af", "#6fa8dc", "#8e7cc3", "#c27ba0"],
                ["#c00", "#e69138", "#f1c232", "#6aa84f", "#45818e", "#3d85c6", "#674ea7", "#a64d79"],
                ["#900", "#b45f06", "#bf9000", "#38761d", "#134f5c", "#0b5394", "#351c75", "#741b47"],
                ["#600", "#783f04", "#7f6000", "#274e13", "#0c343d", "#073763", "#20124d", "#4c1130"]
            ],
            isCheck: true
        });
    }
    changeLanguage(isChecked: boolean): void {
        const _this = this;
        const idsLabel = _this.utilManager.getIdsLabelFromXsl().mainData;
        const idWebsite = "iv_lb_31";
        const exception = [
            'iv_lb_95',
            'iv_lb_ct_35',
            'iv_lb_ct_36',
            'iv_lb_ct_37',
            'iv_lb_ct_38',
            'iv_lb_ct_39',
            'iv_lb_ct_40',
            'iv_lb_ct_41',
            'iv_lb_ct_42',
            'iv_lb_ct_43',
            'iv_lb_ct_44',
        ]

        function changeStyle(value: any, isCheck: any) {
            let isWebsite = false;
            Object.keys(idsLabel).forEach(sectionKey => {
                const section = idsLabel[sectionKey];

                for (let i = 0; i < section.length; i++) {
                    const id = section[i].elementId;

                    if (id == idWebsite) {
                        isWebsite = true;
                        continue;
                    } else if (section[i].isLabel == true) {
                        isWebsite = false;
                        continue;

                    }

                    if (isWebsite ? i % 2 == 0 : i % 2 != 0) {

                        const checkboxes = $(`input[type="checkbox"][data-id="${id}"]`);

                        checkboxes.each((index: number, item: any) => {
                            let $item = $(item);
                            if (exception.includes(id)) {
                                $item.prop('checked', false);
                            } else {
                                // $(this).prop('checked', isCheck);
                                _this.utilManager.toggleCheckbox($item);
                            }
                        });
                        if (exception.includes(id)) {
                            $(`#${id}`).css('display', '')
                        } else {
                            if ($(`#goodsInvoice #${id}`).length || $(`#signatureInvoice #${id}`).length) {

                                if (isCheck == true) {
                                    $(`#${id}`).css('display', "block")
                                } else {
                                    $(`#${id}`).css('display', "none")
                                }
                            } else {
                                $(`#${id}`).css('display', value)
                            }
                        }
                    }
                }
                isWebsite = false;
            });
        }

        if (isChecked) {
            //duyệt qua tất cả id chẵn rồi css style cho nó là display none
            changeStyle('inline-block', isChecked)
        }
        else {
            changeStyle('none', isChecked)
        }

    }
    toggleHidden(item: any, isCheck: any, e?: any): void {
        function handleGroupCheck(dataId: any) {
            return friendsElement.find(item => item !== dataId);
        }

        const dataTableRow = ["iv_lb_74", "iv_lb_76", "iv_lb_86"]
        const idMsHoaDon = "#ms-hoadon";
        const idMst = "iv_lb_96";
        let currentStyle: any = "";
        let currentStyle1: any = "";
        const idMauHD = 'iv_lb_101'

        const checkbox = (item != null) ? item : $(e.target);
        const isChecked = checkbox.is(':checked');
        const dataId = checkbox.data('id');

        var $targetTwoDotElement = $('[data-target="' + dataId + '"]');

        const friendsElement = [
            'iv_lb_78',
            'iv_lb_80'
        ]

        if ($(`#goodsInvoice #${dataId}`).length || $(`#signatureInvoice #${dataId}`).length) {
            currentStyle = "table-cell";
            if ($(`#${dataId}`).hasClass("labelBold")) {
                currentStyle1 = "inline";
            } else {
                currentStyle1 = "block";
            }
        } else {
            currentStyle1 = "inline";
        }

        const $item = $(`#${dataId}`);

        const ally = handleGroupCheck(dataId);
        if (isCheck) {
            if (isChecked == false) {

                $item.css('display', 'none');

                if (dataId == idMst) {
                    $("#mst").css('display', 'none')
                }

                if (dataId == idMauHD) {
                    currentStyle = 'inline'
                    $(`${idMsHoaDon}`).css('display', `${currentStyle}`);
                }
                if (friendsElement.includes(dataId)) {
                    $('input[data-id="' + ally + '"]').prop('checked', true);
                    var $targetAlly = $('[data-target="' + ally + '"]');
                    $targetAlly.css('display', 'none');
                }

                if ($targetTwoDotElement.length > 0) {
                    $targetTwoDotElement.css('display', 'none');
                }

            } else {
                $item.css('display', `${currentStyle1}`);

                if (dataId == idMst) {
                    $("#mst").css('display', 'block')
                }

                if (dataId == idMauHD) {
                    $(`${idMsHoaDon}`).css('display', 'none');
                }

                if (friendsElement.includes(dataId)) {
                    $('input[data-id="' + ally + '"]').prop('checked', false)
                    var $targetAlly = $('[data-target="' + ally + '"]');
                    $targetAlly.css('display', `${currentStyle}`);
                }

                if (dataId == idMauHD) {
                    currentStyle = "contents";
                } else if (dataTableRow.includes(dataId)) {
                    currentStyle = "table-row";
                }

                if ($targetTwoDotElement.length > 0) {
                    $targetTwoDotElement.each((index: number, element: any) => {
                        const $el = $(element);
                        const tagName = element.tagName.toLowerCase();

                        if (tagName === "tr") {
                            $el.css("display", "table-row");
                        } else if (tagName === "td") {
                            $el.css("display", "table-cell");
                        } else {
                            $el.css("display", currentStyle); // fallback nếu không phải tr hoặc td
                        }
                    });
                    // $targetTwoDotElement.css('display', `${currentStyle}`);
                }
            }
        }

    }
    formatCurrency(value: string): void {
        // Trong class chín

        const valueSelected = value; // Lấy giá trị của input


        //false là vn, true là en
        if (valueSelected === 'vn') {

            if (this.isCheckFormat == 'vn') return;

            $(".nb-vn").addClass("show-block-number")
            $(".nb-vn").removeClass("un-show-block-number")

            $(".nb-eu").addClass("un-show-block-number")
            $(".nb-eu").removeClass("show-block-number");

            this.isCheckFormat = 'vn';
        }
        else if (valueSelected === 'en') {
            if (this.isCheckFormat == 'en') return;

            $(".nb-eu").addClass("show-block-number")
            $(".nb-eu").removeClass("un-show-block-number")

            $(".nb-vn").addClass("un-show-block-number");
            $(".nb-vn").removeClass("show-block-number")

            this.isCheckFormat = 'en';
        }
    }

    destroy(): void {
        const _this = this;
        function removeAllEventListeners(): void {
            _this.eventListeners.forEach(({ element, event, handler }) => {
                if (element instanceof HTMLElement) {
                    element.removeEventListener(event, handler);
                } else {
                    $(element).off(event, handler as any);
                }

            });
            _this.eventListeners.clear();
        }

        function clearSessionStorage(): void {
            const invoiceId = _this.utilManager.getInvoiceId();
            CusStorageManager.removeFromSessionStorage(invoiceId + '-grouped-storage');
            CusStorageManager.removeFromSessionStorage(invoiceId + '-main-storage');
            CusStorageManager.removeFromSessionStorage(invoiceId + '-content-storage');
        }
        removeAllEventListeners();
        clearSessionStorage();
        // this.invoiceObject?.destroy(); // Giả định IInvoiceCore có phương thức destroy
        this.invoices = [];
        this.frames = [];
        this.bgs = [];
    }

    //load function

    //hiển thị qrcode
    qrCode(): void {
        var qrCodeContent = $("#qrcodeUrl").val();
        // if (qrCodeContent !== '') {
        //     var qrcodeUrl = $(".qrcodeTable").qrcode({
        //         text: qrCodeContent,
        //         typeNumber: 9,
        //         moduleCount: '53x53',
        //         errorCorrectLevel: 'L',
        //         width: 80,
        //         height: 80
        //     });
        // }
        const imgTag = `
        <img src="${qrCodeContent}" alt="" width="90px;"/>
        `
        $(".qrcodeTable").append(imgTag)
    }


    private loadFormate() {
        const $isCurrentFormat = $(".nb-vn");
        if ($isCurrentFormat.length > 0) { // Kiểm tra nếu phần tử tồn tại
            // Lấy kiểu dáng tính toán của phần tử
            const computedStyle = $isCurrentFormat.css("display");

            // Kiểm tra giá trị của thuộc tính display
            if (computedStyle === "inline-block") {
                setFormatData("nb-vn")
            } else if (computedStyle === "none") {
                setFormatData("nb-eu")
            } else {

                setFormatData("nb-vn")
            }
        }
    }

    public loadAutoHiddenLabel(idsHidden: any, isCheck: boolean = false) {
        // const _this = this;

        // idsHidden.forEach((id: any) => {
        //     const checkbox = $(`[data-id="${id}"]`);

        //     if (checkbox.length) {
        //         checkbox.prop('checked', false);
        //         _this.toggleHidden(checkbox, isCheck)
        //     }
        // });
        const _this = this;

        idsHidden.forEach((id: any) => {
            const checkAndProcess = () => {
                const checkbox = $(`[data-id="${id}"]`);

                if (checkbox.length) {
                    observer.disconnect(); // ngắt quan sát sau khi tìm được
                    checkbox.prop('checked', false);
                    _this.toggleHidden(checkbox, isCheck);
                }
            };

            const observer = new MutationObserver((mutations, obs) => {
                checkAndProcess();
            });

            // Gọi thử 1 lần để xử lý nếu checkbox đã có sẵn trong DOM
            checkAndProcess();

            // Nếu chưa có thì bắt đầu quan sát DOM
            observer.observe(document.body, {
                childList: true,
                subtree: true,
            });
        });


    }

    private async loadChiTietHoaDon(response: InvoiceDetailResponse) {
        let urlLogo = "";
        let urlFrame = "";
        let urlBg = "";
        // let idsHidden: any = [];
        // let hiddenIds = idHidden
        function findIdHidden(userInvoiceId: any) {
            return new Promise((resolve, reject) => {
                //thực hiện tìm các id display none (include cả chỉ tiêu and translate cơ);
                // Mảng các id cần kiểm tra


                // Tạo mảng để lưu các id có style "display: none"
                const hiddenIds = new Set();

                //?câu hỏi là tìm dựa theo tiêu chí nào 
                // ta vào doc của style rồi ta tìm??
                //ta lấy 1 mảng id bao gồm cả chỉ tiêu và translate and ct
                //rồi ta duyệt qua từng cái 1 
                //ta vào trong doc tìm tag style rồi tìm xem có cái class nào chứa id đó không nếu có 
                //thì ta sẽ check xem có style là display none không
                //nếu có thì append id đó vào mảng và tiếp tục cho đến hết
                // Lấy nội dung XSL từ API
                var xslRequest = new XMLHttpRequest();
                var urlXslFile: any = '';
                var invoiceId = _this.utilManager.getInvoiceId();
                const xslFile = generateXslPath(response);

                // urlXslFile = "../../../../../assets/mau/mau/mau01/demo-template.xsl";
                urlXslFile = _this.apiUrl + "/api/v1/invoice/xml/" + extractFileNameWithoutExtension(xslFile) + `/${userInvoiceId}`;

                xslRequest.open('GET', urlXslFile, true);
                const token = _this.authService.getToken();

                xslRequest.setRequestHeader("Authorization", `Bearer ${token}`);
                xslRequest.onload = function () {
                    if (xslRequest.status >= 200 && xslRequest.status < 400) {
                        const parser = new DOMParser();

                        const xmlDoc = parser.parseFromString(xslRequest.responseText, "application/xml");

                        // Tìm tất cả các thẻ <style> trong tài liệu
                        const styleTag: any = xmlDoc.querySelector('style');

                        const styleContent = styleTag.textContent || styleTag.innerText;

                        // Kiểm tra xem có comment <!-- section new styles --> trong nội dung của thẻ <style> không
                        const commentIndex = styleContent.indexOf('/* section new styles */');

                        if (commentIndex !== -1) {
                            // Nếu tìm thấy comment, lấy nội dung sau comment
                            const contentAfterComment = styleContent.substring(commentIndex);

                            if (contentAfterComment != undefined || contentAfterComment != null) {


                                // Lọc toàn bộ rule CSS trong phần sau comment
                                const rules = contentAfterComment.split('}');

                                rules.forEach((rule: any) => {
                                    if (
                                        rule.includes('display: none') &&
                                        /font/i.test(rule) // chỉ xét các rule có chứa "font"
                                    ) {
                                        // Tìm tất cả các ID, class, hoặc tag trong selector (phần trước dấu '{')
                                        const selectorPart = rule.split('{')[0];

                                        // Tách từng selector riêng biệt (ví dụ: .font-hide, #font-1, font[style], etc.)
                                        const selectors = selectorPart.split(',');

                                        selectors.forEach((sel: any) => {
                                            const trimmed = sel.trim();

                                            // Tìm các ID kiểu #id
                                            const idMatch = trimmed.match(/#([\w-]+)/);
                                            if (idMatch) {
                                                hiddenIds.add(idMatch[1]);
                                            }

                                            // Tìm các class kiểu .class-name
                                            const classMatch = trimmed.match(/\.([\w-]+)/);
                                            if (classMatch) {
                                                hiddenIds.add(classMatch[1]);
                                            }

                                            // Nếu là tag name là 'font'
                                            if (/^font\b/i.test(trimmed)) {
                                                const fontIdMatch = trimmed.match(/^font#([\w-]+)/i);


                                                if (fontIdMatch) {
                                                    const fullId = fontIdMatch[1]; // ví dụ: "iv_lb_01"

                                                    hiddenIds.add(fullId); // push nguyên ID vào set
                                                }
                                            }
                                        });
                                    }
                                });

                                if (hiddenIds.size == 0) {
                                    resolve([]); // Resolve with an empty array if no hidden IDs
                                } else {
                                    resolve(Array.from(hiddenIds)); // Resolve with the found hidden IDs
                                }

                            }
                        }
                    } else {
                        reject(new Error('Failed to load XSL file.'));
                    }
                }
                xslRequest.onerror = function () {
                    reject(new Error('Network error while loading XSL file.'));
                };
                xslRequest.send();
            })
        }

        function getIdHidden(idHidden: any) {
            _this.idsHidden = idHidden;
        }

        function extractFileNameWithoutExtension(path: string): string {
            // Lấy phần sau dấu '/' cuối cùng
            const fileNameWithExt = path.substring(path.lastIndexOf('/') + 1);
            // Lấy phần trước dấu '.' đầu tiên
            const fileName = fileNameWithExt.substring(0, fileNameWithExt.indexOf('.'));
            return fileName;
        }

        function generateXslPath(response: InvoiceDetailResponse): string {
            return `/Content/EInvoice/${response.userInvoice.UserId}/HOA_DON_DIENTU/${response.userInvoice.Id}/template.xsl`
        }

        function generateUrl(response: InvoiceDetailResponse, fileName: string) {
            return `/Content/EInvoice/${response.userInvoice.UserId}/HOA_DON_DIENTU/${response.userInvoice.Id}/${fileName}.png`
        }

        function processSetImage(urlLogo: string, urlFrame: string, urlBackground: string) {
            //thực hiện lưu logo sau
            const frameUrl = _this.apiUrl + urlFrame + `?v=${new Date().getTime()}`;
            const bgUrl = _this.apiUrl + urlBackground + `?v=${new Date().getTime()}`;
            let logoUrl = _this.apiUrl + urlLogo + `?v= ${new Date().getMilliseconds()}`;

            const frameElement = document.querySelector('#frame_border');
            const bElement = document.querySelector('.bgBox');
            let logoElement = document.querySelector('#acman_image_logo') as HTMLImageElement;

            logoElement!.setAttribute('src', logoUrl);
            logoElement!.setAttribute('style', '');

            // _this.logoUrl = logoUrl;
            $('#acman_block_logo').attr('src', logoUrl)


            if (frameUrl) {
                //thực hien boc tach id frame url
                frameElement!.setAttribute("style", `--background-frame: url('${frameUrl}');`);
            }

            if (bgUrl) {
                bElement!.setAttribute("style", `--background-bg: url('${bgUrl}');`);
            }
            let imageURL = 'data:image/jpeg;base64,iVBORw0KGgoAAAANSUhEUgAAAiQAAAD6CAMAAACmhqw0AAAA+VBMVEUAAAD29u3u7unt7ent7enu7uju7uihoqCio6Gio6KjpKOkpaSmpqSmp6WoqKaqq6mqq6qrq6qsrautrauur62wsa6xsa+xsrCys7GztLK0tbK1trS2t7S3t7W4uba5ure6u7e7vLm8vbu9vrvAwL3Awb3DxMHFxcPGxsPHx8TIycXLzMjLzMnMzMnNzsrPz8vP0MzQ0M3S0s/U1NDV1dLX19TY2NTY2NXZ2dba2tXb29bc3Nfc3Njc3dnd3dre3tre39vg4Nvh4dzi4t3i4t7j497k5N/k5ODl5eDl5eHl5uLm5uHn5+Lo6OPp6eTq6uXr6+bs7Oft7eh54KxIAAAAB3RSTlMAHKbl5uztvql9swAABA1JREFUeNrt3VlT01AYgOG0oEEE910URNzFBVFcqCgKirLU/P8fI3QYbEOSdtrMyJzzvHfMlFx833NBQuY0SRrN8UwqabzZSJLGaYNQVacaSdMUVF0zGTMEVTeWmIH6BYkgESSCRJAIEkEiSCRIBIkgESSCRJAIEkEiQSJIBIkgESSCRJAIEgkSQSJIBIkgESSCRJBIkAgSQSJIBIkgESSCRIJEkAgSQSJIBIkgkSARJIJEkAgSQSJIBIkEiSARJIJEkAgSQSJIJEgEiSARJIJEkAgSQSJBIkgEiSARJIJEkAgSCRJBIkgEiSARJIJEgkSQ5PvxbdS+tyEJuZVb0+noTV579geSQGs/SOvqxiYkYfYwra+rbUhC7NNEjUjSJ5CE2P06jaTnIAmxKwe7vb468t3N14WOki1IAuzMwWrf1HCh3Q6S95AEWGe1b0/WlSCBBBJIIAkdSXvt1aNXa21IICld7dJU5+epJUggKV7tzuzRA4/ZHUggKVrtfNdjsXlIIClY7XLPw9NlSCA5vtqLPUguQgLJsdX+zv0fZhsSSPKrXckhWSn5jV8zG5DEiuR1DsnrEiOX0vMbkESKZDWHZLXMSFqsBJIIkOz1vn40sVdqpFgJJDHc3dzsQXKzwkihEkhiQLI+2f3y+3qVkSIlkMSAJFvsQrJYbaRACSRRIMlenj0UcPZlPyPHlUASB5Jsc+7cwevMc5v9jRxTAkkkSPbb+riVZYMYySuBJB4kJRUYySmBJHYkhUZ6lUASOZISIz1KIIkbSamRbiWQxIZkvT2YkS4lkESGpDV9tz2YkX9KIIkLSWs6TY+U9DFypASSqJC0OicfHSrpa2T/k5BEh6R1eDpWR8kARtIZSGJD0jo6QW1fySBGIIkOSavrlL27PwcxAklsSFo9JzFOppBAkl9ta5jTOiGJCslQRiCJCslwRiCJCcmQRiCJCMmwRiCJB8mXoU+YhyQaJM9TSCCBBBJIIIEEEkgggQQSSCCJAsnyzLA9hiQWJCfnSpBAAgkkkATXxFCnPxfU7iB5B0mAXT5Y7Z3t0Y087SDZgCTA7tX6bZ5TGSQBtlwrkgVIgmy+RiMXdiEJsp3b9Rn5nEESaC/O1/P3yMJuBkm4bX94O2rvNiKbWXRIBIkgESSCRJAIEkEiQSJIBIkgESSCRJAIEgkSQSJIBIkgESSCRIJEkAgSQSJIBIkgESQSJIJEkAgSQSJIBIkgkSARJIJEkAgSQSJIBIkEiSARJIJEkAgSQSJIJEgEiSARJIJEkAgSCRJBIkgEiSARJIJEkEiQCBJBIkgEiSARJIJEgkSQCBJBIkgEiSARJBIkgkSQ6P8gGTMDVTeWNA1B1TWTxmlTUFWnGknSaI4bhMoabzaSv+4BHFVoHZzfAAAAAElFTkSuQmCC'

            logoElement.onerror = function () {
                console.log('loog end');
                logoElement.onerror = null;
                logoElement.setAttribute("src", "");
                $('#acman_block_logo').attr('src', imageURL);
            };
        }

        function uiMutual() {
            let invoiceCore = _this.initInvoice();
            let mainData;

            mainData = _this.utilManager.getIdsLabelFromXsl().mainData;
            _this.groupedStorageData = mainData.groupedStorageData;

            invoiceCore.attributeToElement();
            invoiceCore.attributeToLabel(mainData!)
            invoiceCore.addResizeToTd();
            invoiceCore.addResizeToTable();

            _this.qrCode();
            _this.loadFormate();


        }

        const _this = this;
        let invoiceCore = this.initInvoice();

        let data: InvoiceDefaultResponse = response.userInvoice.InvoiceTemplate;

        //thực hiện tạo api 

        if (data && data.XmlTemplate && data.TemplateUrl) {
            console.time('⏱️ View Invoice Render Time');
            CusStorageManager.clearAllSessionStorage();
            const xslFile = generateXslPath(response);

            urlLogo = generateUrl(response, 'logo');
            urlFrame = generateUrl(response, 'frame');
            urlBg = generateUrl(response, 'background');
            let xmlUrl = this.apiUrl + "/api/v1/invoice/xml/" + extractFileNameWithoutExtension(data.XmlTemplate) + `/${response.userInvoice.Id}`;
            let xslUrl = this.apiUrl + "/api/v1/invoice/xml/" + extractFileNameWithoutExtension(xslFile) + `/${response.userInvoice.Id}`;
            // let xslUrl = "../../../../../assets/mau/mau/mau01/fix.xsl";

            await invoiceCore.displayToView(xmlUrl, xslUrl, "invoice_view", (e: any) => {
                getIdHidden(e);
            }, () => {
                uiMutual();
                this.groupItem1.setInitializeState();
                processSetImage(urlLogo, urlFrame, urlBg);

            });
            console.timeEnd('⏱️ View Invoice Render Time');

            const value = this.invoiceBusiness.isCheckLanguage();
            this.groupItem1.setCheckedLanguage(value);

            let imageURL = 'data:image/jpeg;base64,iVBORw0KGgoAAAANSUhEUgAAAiQAAAD6CAMAAACmhqw0AAAA+VBMVEUAAAD29u3u7unt7ent7enu7uju7uihoqCio6Gio6KjpKOkpaSmpqSmp6WoqKaqq6mqq6qrq6qsrautrauur62wsa6xsa+xsrCys7GztLK0tbK1trS2t7S3t7W4uba5ure6u7e7vLm8vbu9vrvAwL3Awb3DxMHFxcPGxsPHx8TIycXLzMjLzMnMzMnNzsrPz8vP0MzQ0M3S0s/U1NDV1dLX19TY2NTY2NXZ2dba2tXb29bc3Nfc3Njc3dnd3dre3tre39vg4Nvh4dzi4t3i4t7j497k5N/k5ODl5eDl5eHl5uLm5uHn5+Lo6OPp6eTq6uXr6+bs7Oft7eh54KxIAAAAB3RSTlMAHKbl5uztvql9swAABA1JREFUeNrt3VlT01AYgOG0oEEE910URNzFBVFcqCgKirLU/P8fI3QYbEOSdtrMyJzzvHfMlFx833NBQuY0SRrN8UwqabzZSJLGaYNQVacaSdMUVF0zGTMEVTeWmIH6BYkgESSCRJAIEkEiSCRIBIkgESSCRJAIEkEiQSJIBIkgESSCRJAIEgkSQSJIBIkgESSCRJBIkAgSQSJIBIkgESSCRIJEkAgSQSJIBIkgkSARJIJEkAgSQSJIBIkEiSARJIJEkAgSQSJIJEgEiSARJIJEkAgSQSJBIkgEiSARJIJEkAgSCRJBIkgEiSARJIJEgkSQ5PvxbdS+tyEJuZVb0+noTV579geSQGs/SOvqxiYkYfYwra+rbUhC7NNEjUjSJ5CE2P06jaTnIAmxKwe7vb468t3N14WOki1IAuzMwWrf1HCh3Q6S95AEWGe1b0/WlSCBBBJIIAkdSXvt1aNXa21IICld7dJU5+epJUggKV7tzuzRA4/ZHUggKVrtfNdjsXlIIClY7XLPw9NlSCA5vtqLPUguQgLJsdX+zv0fZhsSSPKrXckhWSn5jV8zG5DEiuR1DsnrEiOX0vMbkESKZDWHZLXMSFqsBJIIkOz1vn40sVdqpFgJJDHc3dzsQXKzwkihEkhiQLI+2f3y+3qVkSIlkMSAJFvsQrJYbaRACSRRIMlenj0UcPZlPyPHlUASB5Jsc+7cwevMc5v9jRxTAkkkSPbb+riVZYMYySuBJB4kJRUYySmBJHYkhUZ6lUASOZISIz1KIIkbSamRbiWQxIZkvT2YkS4lkESGpDV9tz2YkX9KIIkLSWs6TY+U9DFypASSqJC0OicfHSrpa2T/k5BEh6R1eDpWR8kARtIZSGJD0jo6QW1fySBGIIkOSavrlL27PwcxAklsSFo9JzFOppBAkl9ta5jTOiGJCslQRiCJCslwRiCJCcmQRiCJCMmwRiCJB8mXoU+YhyQaJM9TSCCBBBJIIIEEEkgggQQSSCCJAsnyzLA9hiQWJCfnSpBAAgkkkATXxFCnPxfU7iB5B0mAXT5Y7Z3t0Y087SDZgCTA7tX6bZ5TGSQBtlwrkgVIgmy+RiMXdiEJsp3b9Rn5nEESaC/O1/P3yMJuBkm4bX94O2rvNiKbWXRIBIkgESSCRJAIEkEiQSJIBIkgESSCRJAIEgkSQSJIBIkgESSCRIJEkAgSQSJIBIkgESQSJIJEkAgSQSJIBIkgkSARJIJEkAgSQSJIBIkEiSARJIJEkAgSQSJIJEgEiSARJIJEkAgSCRJBIkgEiSARJIJEkEiQCBJBIkgEiSARJIJEgkSQCBJBIkgEiSARJBIkgkSQ6P8gGTMDVTeWNA1B1TWTxmlTUFWnGknSaI4bhMoabzaSv+4BHFVoHZzfAAAAAElFTkSuQmCC'
            $('#acman_block_logo').attr('src', imageURL);

            try {
                if (this.getIdhidden().length > 0) {
                    this.loadAutoHiddenLabel(this.getIdhidden(), false);
                } else {
                    this.loadAutoHiddenLabel(idHidden, true);

                }
            } catch (error) {
                console.error('Error:', error);
            }
        }
    }


    //sort section
    public handleSortSellerSection() {
        const _this = this;
        $("#accordion-child-content-02").sortable({
            handle: ".sort-icon",
            // cancel: ".accordion-layout",
            update: function (event: any, ui: any) {
                let order = ($(this) as any).sortable("toArray", { attribute: "data-id" });



                const sellerArea = $("#tableSeller");

                const sortedElements = _this.invoiceBusiness.sortSellerBuyerArea(order);
                // sellerArea.empty();
                sellerArea.append(sortedElements);
                let sortedGrouped = _this.invoiceBusiness.sortGroupsByOrder(_this.itemSeller, order);
                _this.groupItem1.setItemSeller(sortedGrouped);


                // thực hiện sao lưu vị trí mới của các label vào trong storage
                _this.invoiceBusiness.savePositionStorage('sellerInvoice', order)
            }
        }).disableSelection();
    }

    public handleSortBuyerSection() {
        let _this = this;
        $("#accordion-child-content-03").sortable({
            handle: ".sort-icon",
            update: function (event: any, ui: any) {
                let order = ($(this) as any).sortable("toArray", { attribute: "data-id" });

                const sellerArea = $("#tableBuyer");
                const sortedElements = _this.invoiceBusiness.sortSellerBuyerArea(order);
                // sellerArea.empty();
                sellerArea.append(sortedElements);

                let sortedGrouped = _this.invoiceBusiness.sortGroupsByOrder(_this.itemBuyer, order);
                _this.groupItem1.setItemBuyer(sortedGrouped);

                _this.invoiceBusiness.savePositionStorage('buyerInvoice', order);
            }
        }).disableSelection();
    }

    public handleSortGoodsSection() {
        const _this = this;

        function sortProducts(order: any) {
            const data: Array<any> = [];
            //xử lý lấy cái item index chẵn

            order.forEach((idString: any) => {
                let ids = idString.split('-');

                ids.forEach((id: any, index: number) => {
                    let itemToMove: any = '';
                    if (index > 0 && index % 2 != 0) {
                        return;
                    }

                    itemToMove = $(`#${id}`).parent('td').length ? $(`#${id}`).closest('td') : $(`#${id}`)


                    if (itemToMove) {
                        data.push(itemToMove); // Clone DOM + các sự kiện đi kèm

                    }
                });
            });

            return data;
        }

        function sortPosition(order: any) {
            const data: Array<any> = [];
            let index = 1;
            let idTotal = ''; // Lưu id của ô "Thành tiền"
            let totalIndex = 0; // Lưu vị trí của ô "Thành tiền"
            const indexQuantityPrice: Array<any> = []; // Lưu vị trí của "Số lượng" và "Đơn giá"

            // Xử lý từng chuỗi thứ tự trong `order`
            order.forEach((idString: any) => {
                const ids = idString.split('-');

                ids.forEach((id: any, idx: any) => {
                    let itemToMove: any = '';

                    // Bỏ qua các chỉ số lẻ
                    if (idx > 0 && idx % 2 !== 0) {
                        return;
                    }

                    // Tìm phần tử trong DOM
                    itemToMove = $(`#tbodyPosition td[data-target="${id}"]`).length
                        ? $(`#tbodyPosition td[data-target="${id}"]`)
                        : null;

                    if (itemToMove) {
                        // Xử lý thẻ <font>
                        const fontElement = itemToMove.find('font');
                        const fontElementText = fontElement.text();
                        const fontTdElement = $(`#${id}`);
                        if (fontElement.length) {
                            const fontText = fontTdElement.text().trim();

                            // Kiểm tra và lưu id, vị trí tương ứng
                            if (fontText === 'Thành tiền') {
                                idTotal = id;
                                totalIndex = index; // Lưu vị trí của "Thành tiền"
                            }
                            if (fontText === 'Số lượng') {

                                indexQuantityPrice.push({ type: 'quantity', index });
                            }
                            if (fontText === 'Đơn giá') {

                                indexQuantityPrice.push({ type: 'price', index });
                            }

                            // Cập nhật chỉ mục hiển thị
                            fontElement.text(`${fontElementText}`);
                        }

                        // Clone phần tử và lưu vào mảng data
                        data.push(itemToMove); // Clone DOM và các sự kiện
                    }
                });
                index++;
            });

            return { data: data, idTotal: idTotal, totalIndex: totalIndex, indexQuantityPrice: indexQuantityPrice };
        }

        function sortGoods(order: any) {
            // Lấy tất cả các `<tr>` trong `.tbody-products`
            const $trs = $(".tbody-products");

            // Duyệt qua từng hàng
            $trs.each(function (index: number, item: any) {
                const $row = $(item); // Chuyển `item` thành jQuery object
                const rowData: Array<any> = []; // Mảng lưu `<td>` theo thứ tự của từng hàng

                // Lặp qua từng chuỗi thứ tự trong `order`
                order.forEach((idString: any) => {
                    let ids = idString.split('-'); // Tách chuỗi `id` bằng dấu `-`

                    ids.forEach((id: any, idx: any) => {
                        // Bỏ qua chỉ số lẻ (nếu cần)
                        if (idx > 0 && idx % 2 !== 0) {
                            return;
                        }

                        // Tìm `<td>` dựa trên `data-target`
                        const itemToMove = $row.find(`td[data-target="${id}"]`).length
                            ? $row.find(`td[data-target="${id}"]`)
                            : null;

                        if (itemToMove) {
                            rowData.push(itemToMove); // Clone `<td>` và sự kiện
                        }
                    });
                });

                // Xóa các `<td>` hiện tại trong hàng
                $row.empty();

                // Append các `<td>` đã được sắp xếp vào hàng
                rowData.forEach(td => $row.append(td));
            });
        }

        $("#accordion-child-content-04").sortable({
            handle: ".sort-icon",
            update: function (event: any, ui: any) {
                let order = ($(this) as any).sortable("toArray", { attribute: "data-id" });
                // order = order.map(item => item.replace(/-iv_lb_ct_\d+$/, ""));

                let tableHeader = $("#goodsInvoice > tr:first");
                let positionTr = $("#tbodyPosition");

                const data = sortProducts(order);
                const dataPostion = sortPosition(order);
                sortGoods(order);

                tableHeader.empty();
                tableHeader.append(data);
                positionTr.empty();
                positionTr.append(dataPostion.data);


                _this.invoiceBusiness.stackActiveRow(
                    selectedTitle,
                    () => _this.initInvoice().removeAllEventsAndActiveRows(true),
                    (block: any) => _this.initInvoice().activeBlockByAccordion(block)
                );
                _this.initInvoice().activeResizeColJquery();
                _this.invoiceBusiness.savePositionStorage('goodsInvoice', order);
            }
        }).disableSelection();
    }

    public handleSortFooterSection() {
        const _this = this;
        function sortFooterArea(items: any) {
            const data: Array<any> = [];
            items.forEach((idString: any) => {
                let ids: any = '';
                let itemToMove: any = '';
                if (!_this.utilManager.checkAndHandlePlus(idString)) {
                    ids = idString.split('-');

                    ids.forEach((id: any) => {
                        // Tránh sao chép sai các mục - tìm DOM chính xác
                        itemToMove = $(`tr[data-target="${id}`).length ? $(`tr[data-target="${id}`) : ''

                        if (itemToMove) {
                            data.push(itemToMove);
                        }
                    });
                } else {
                    itemToMove = $(`tr[data-target="${idString}`).length ? $(`tr[data-target="${idString}`) : ''

                    if (itemToMove) {
                        data.push(itemToMove);
                    }
                }
            });
            return data;
        }

        $("#accordion-child-content-07").sortable({
            handle: ".sort-icon",
            update: function (event: any, ui: any) {
                let order = ($(this) as any).sortable("toArray", { attribute: "data-id" });

                const sellerArea = $("#tableFooter");
                const sortedElements = sortFooterArea(order);
                // sellerArea.empty();
                sellerArea.append(sortedElements);
                _this.invoiceBusiness.savePositionStorage('footerInvoice', order);
            }
        }).disableSelection();
    }
}