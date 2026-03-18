import { Injectable } from "@angular/core";
import { InvoiceConfig } from "./interfaces/styleConfig";
import { CusStorageManager } from "../../storage.service";

@Injectable({
    providedIn: 'root' // Ensures it is provided at the root level
})
export class UtilManager {
    private groupedStorageData: any = {};

    constructor() {

    }

    public checkAndHandlePlus(idString: any) {
        // Kiểm tra xem chuỗi có chứa "+"
        if (!idString.includes('+')) {
            return false;
        } else {
            return true;
        }
    }
    //kiểm tra xem ảnh upload có phải định dạng png jpg jpeg and có size 512x 512 đổ xuống không nhỉ
    static validateImage(file: File): boolean {
        if (!file) {
            return false;
        }

        const validTypes = ["image/png", "image/jpeg", "image/jpg"];
        if (!validTypes.includes(file.type)) {
            return false;
        }

        const minSize = 5 * 1024; // 5 KB
        const maxSize = 10 * 1024 * 1024; // 10 MB

        if (file.size < minSize || file.size > maxSize) {
            return false;
        }

        return true;
    }

    toggleCheckbox($element: JQuery<HTMLElement>) {
        $element.prop('checked', function (_, checked) {
            return !checked;
        }).change();
    }

    getKeySection() {
        return {
            header: {
                id: "headerInvoice",
                selector: "#headerInvoice .row-content",
            },
            seller: {
                id: "sellerInvoice",
                selector: "#sellerInvoice .row-content",
                table: "#tableSeller"
            },
            buyer: {
                id: "buyerInvoice",
                selector: "#buyerInvoice .row-content",
                table: "#tableBuyer"
            },
            goods: {
                id: "goodsInvoice",
                selector: "#goodsInvoice .row-content",
            },
            payments: {
                id: "infoPayment",
                selector: "#infoPayment .row-content",
            },
            signatures: {
                id: "signatureInvoice",
                selector: "#signatureInvoice .row-content",
            },
            footer: {
                id: "footerInvoice",
                selector: "#footerInvoice .row-content",
            },
        };
    }

    getInvoiceId() {
        let urlSegments = window.location.pathname.split("/");
        const invoiceId = urlSegments[urlSegments.length - 1]; // Lấy phần tử cuối
        return invoiceId;
    }

    //layout default
    getIdsLabelFromXsl(): { groupedStorageData: any, mainData: any } {
        const invoiceId = this.getInvoiceId();


        function getKeyContentSection() {
            return {
                header: {
                    id: "headerInvoice",
                    selector: "#headerInvoice .content-row",
                },
                seller: {
                    id: "sellerInvoice",
                    selector: "#sellerInvoice .content-row",
                    table: "#tableSeller"
                },
                buyer: {
                    id: "buyerInvoice",
                    selector: "#buyerInvoice .content-row",
                    table: "#tableBuyer"
                },
                goods: {
                    id: "goodsInvoice",
                    selector: "#goodsInvoice .content-row",
                },
                payments: {
                    id: "infoPayment",
                    selector: "#infoPayment .content-row",
                },
                signatures: {
                    id: "signatureInvoice",
                    selector: "#signatureInvoice .content-row",
                },
                footer: {
                    id: "footerInvoice",
                    selector: "#footerInvoice .content-row",
                },
            };
        }

        function _getIdsFromLabel(selector: string, table: string, sectionKey: string): InvoiceConfig[] {

            function checkGroup(el: any, table: string): string {
                function splitIds(input: string): string[] {
                    return input.match(/iv_lb_\d+/g) || [];
                }

                // Lấy tất cả `tr` có `data-target` và lọc ra mảng `data`
                const data: string[] = Array.from(document.querySelectorAll(`${table} tr`))
                    .map(tr => (tr as HTMLElement).getAttribute("data-target"))
                    .filter(Boolean) as string[];

                for (const item of data) {
                    if (splitIds(item).includes(el.id)) {
                        return item; // Thoát sớm nếu tìm thấy kết quả
                    }
                }

                return "";
            }


            const elements = $(selector).toArray();

            const elementsConfig: InvoiceConfig[] = elements.map((el: HTMLElement) => {
                const group = checkGroup(el, table);
                const isLabel = $(el).hasClass('label-font');
                let currentElementType = '';
                if ($(el).is('td')) {
                    currentElementType = 'td'
                } else if ($(el).is('tr')) {
                    currentElementType = 'tr'
                } else if ($(el).is('font')) {
                    currentElementType = 'font'
                } else if ($(el).is('span')) {
                    currentElementType = 'span'
                }
                return {
                    elementId: el.id,
                    originalContent: $(el).text().trim() || "false",
                    updatedTitle: "",
                    grouped: isLabel ? el.id : group,
                    isLabel: isLabel,
                    dataTarget: $(el).data('target') || '',
                    fontFamily: '',
                    fontSize: '',
                    fontColor: '',
                    fontWeight: '',
                    fontStyle: '',
                    textDecoration: '',
                    isHidden: false,
                    sectionArea: sectionKey,
                    elementType: 'Label',
                    htmlType: currentElementType,
                    display: ''
                };
            });

            return elementsConfig;

        }

        function _getIdsContent(selector: string, table: string, sectionKey: string): InvoiceConfig[] {
            const elementsConfig: InvoiceConfig[] = $(selector).toArray().map((el: HTMLElement) => {
                let currentElementType = '';
                if ($(el).is('td')) {
                    currentElementType = 'td'
                } else if ($(el).is('tr')) {
                    currentElementType = 'tr'
                } else if ($(el).is('font')) {
                    currentElementType = 'font'
                } else if ($(el).is('span')) {
                    currentElementType = 'span'
                }
                return {
                    elementId: el.id,
                    originalContent: "",
                    updatedTitle: "",
                    grouped: '',
                    isLabel: false,
                    dataTarget: "",
                    fontFamily: '',
                    fontSize: '',
                    fontColor: '',
                    fontWeight: '',
                    fontStyle: '',
                    textDecoration: '',
                    isHidden: false,
                    sectionArea: sectionKey,
                    elementType: 'Content',
                    htmlType: currentElementType,
                    display: ''
                };
            });
            return elementsConfig;
        }

        const mainResult: any = {};
        const contentData: any = {};
        const keySections: any = this.getKeySection();
        const keySectionsContent: any = getKeyContentSection();

        const groupedStorage: any = CusStorageManager.getFromSessionStorage(invoiceId + '-grouped-storage');
        const mainStorage = CusStorageManager.getFromSessionStorage(invoiceId + '-main-storage');

        if (groupedStorage?.length! > 0) {
            let ischeck = JSON.parse(groupedStorage);
            this.groupedStorageData = ischeck;
            return { groupedStorageData: this.groupedStorageData, mainData: JSON.parse(mainStorage!) };
        }

        const groupDataEfficiently = (data: any[]): any[] => {

            const result: any[] = [];
            const dateIds = new Set(["iv_lb_07", "iv_lb_08", "iv_lb_09", "iv_lb_10", "iv_lb_11", "iv_lb_12"]);
            const dateGroup: any[] = [];
            const targetMap = new Map(data.map(item => [item.dataTarget, item]));

            let i = 0;

            while (i < data.length) {
                const item = data[i];

                if (item.grouped && item.grouped.includes('+')) {
                    const plusCount = (item.grouped.match(/\+/g) || []).length;
                    const groupObj: any = {};
                    for (let j = 0; j <= plusCount && i < data.length; j++) {
                        let pair;
                        pair = data.slice(i, i + 2);
                        let hasIvLb31 = pair.some(item => item.elementId === 'iv_lb_31');

                        if (hasIvLb31) {

                            pair = [pair.find(item => item.elementId === 'iv_lb_31')]; // Chỉ lấy phần tử có elementId = 'iv_lb_31'
                            ;
                            const ids = item.elementId;
                            const targetItem = targetMap.get(ids);
                            if (targetItem && targetItem !== item) {
                                pair.push(targetItem);
                            }
                            groupObj[`grouped_${j + 1}`] = pair;
                            // result.push({ "none": pair });
                            i += 1;
                        }
                        else {
                            const ids = pair.map(p => p.elementId).join("+");
                            const targetItem = targetMap.get(ids);
                            if (targetItem && !pair.includes(targetItem)) {
                                pair.push(targetItem);
                            }
                            groupObj[`grouped_${j + 1}`] = pair;
                            i += 2;
                        }

                    }
                    result.push(groupObj);
                } else {
                    let pair = data.slice(i, i + 2);

                    let hasIvLb31 = pair.some(item => item.elementId === 'iv_lb_31');
                    let isLabel = pair.some(item => item.isLabel === true);
                    let findGroupDate = pair.some(item => dateIds.has(item.elementId));

                    if (hasIvLb31 || isLabel) {
                        if (hasIvLb31 && isLabel) {
                            const indexIvLb31 = pair.findIndex(item => item.elementId === 'iv_lb_31');
                            const indexLabel = pair.findIndex(item => item.isLabel === true);
                            if (indexIvLb31 < indexLabel) {
                                pair = [pair.find(item => item.elementId === 'iv_lb_31')]; // Chỉ lấy phần tử có elementId = 'iv_lb_31'
                            } else {
                                pair = [pair.find(item => item.isLabel === true)]; // Chỉ lấy phần tử có elementId = 'iv_lb_31'
                            }
                        } else {
                            if (hasIvLb31) {
                                pair = [pair.find(item => item.elementId === 'iv_lb_31')]; // Chỉ lấy phần tử có elementId = 'iv_lb_31'
                            } else if (isLabel) {
                                pair = [pair.find(item => item.isLabel === true)]; // Chỉ lấy phần tử có elementId = 'iv_lb_31'
                            }
                        }

                        const ids = item.elementId;
                        const targetItem = targetMap.get(ids);
                        if (targetItem && targetItem !== item) {
                            pair.push(targetItem);
                        }

                        // groupObj[`grouped_${j + 1}`] = pair;
                        result.push({ "none": pair });

                        i += 1;
                    } else if (findGroupDate) {
                        dateGroup.push(pair.find(item => dateIds.has(item.elementId)));
                        i++;
                    } else {

                        const ids = pair.map(p => p.elementId).join("+");
                        const targetItem = targetMap.get(ids);
                        if (targetItem && !pair.includes(targetItem)) {
                            pair.push(targetItem);
                            data = data.filter((item: any) => item.elementId != targetItem.elementId);
                        }
                        result.push({ "none": pair });
                        i += 2;
                    }
                }
            }

            if (dateGroup.length) {
                result.push({ "none": dateGroup });
            }
            return result;
        };

        Object.keys(keySections).forEach(sectionKey => {
            const section = keySections[sectionKey];
            const ids = _getIdsFromLabel(section.selector, section.table, sectionKey);
            
            const groupedData = groupDataEfficiently(ids);
            this.groupedStorageData[section.id] = groupedData;
            mainResult[section.id] = ids;
        });

        Object.keys(keySectionsContent).forEach(sectionKey => {
            const section: any = keySectionsContent[sectionKey];
            contentData[section.id] = _getIdsContent(section.selector, section.table, section.id);
        });


        if (contentData['headerInvoice'].length > 0) {
            CusStorageManager.saveToSessionStorage(invoiceId + '-content-storage', contentData);
        }

        if (this.groupedStorageData['headerInvoice'].length > 0) {
            CusStorageManager.saveToSessionStorage(invoiceId + '-grouped-storage', this.groupedStorageData);
        }


        if (mainResult['headerInvoice'].length > 0) {
            CusStorageManager.saveToSessionStorage(invoiceId + '-main-storage', mainResult);
        }

        return { groupedStorageData: this.groupedStorageData, mainData: mainResult };
    }
}

export let currentformatNumber: any = '';

export function setFormatData(value: any) {
    currentformatNumber = value; // Cập nhật giá trị
}

// Hàm đợi giá trị sẵn sàng
export function getCurrentFormatNumber(): Promise<any> {
    return new Promise((resolve) => {
        const interval = setInterval(() => {
            if (currentformatNumber !== '') {
                clearInterval(interval);
                resolve(currentformatNumber);
            }
        }, 50); // Kiểm tra mỗi 50ms
    });
}