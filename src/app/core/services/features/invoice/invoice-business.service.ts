import { Injectable } from "@angular/core";
import { CusStorageManager } from "../../storage.service";
import { UtilManager } from "./invoice-util.service";
import { OutputAccordion } from "../../../../features/invoice/components/accordion/accordion";
declare var $: any;

@Injectable({
    providedIn: 'root'
})
export class InvoiceBussiness {

    constructor(private utilManager: UtilManager) {
    }


    public stackActiveRow(selectedTitle: any, callback1?: () => void, callback2?: (block: string) => void, option?: OutputAccordion, invoice?: any) {
        const invoiceId = this.utilManager.getInvoiceId();
        const selected = selectedTitle;
        const storageContent = CusStorageManager.getFromSessionStorage(invoiceId + '-content-storage');
        const data = storageContent ? JSON.parse(storageContent) : null;
        const keyOfId = this.utilManager.getKeySection();
        let value = this.utilManager.getIdsLabelFromXsl().mainData;

        selected.forEach((block: any) => {
            const data1 = this._filterIdByAccordion1(block, keyOfId, value);
            const data2 = this._filterIdByAccordion1(block, keyOfId, data);
            if (option?.id === block) {
                callback1?.();
                callback2?.(block);
                invoice.activeRow({ [data1.key]: data1.keyData });

                if (data) {
                    invoice.activeRow({ [data2.key]: data2.keyData });
                }
                invoice.clickActiveLabel(data1.key);
            }
        });
    }

    //tien ich method
    public destroySortable(accordionName: string) {
        const $element = $(`#${accordionName}`);
        if ($element.data('ui-sortable')) {
            $element.sortable("destroy");
        }
    }

    public sortSellerBuyerArea(items: any) {
        const data: Array<any> = [];
        items.forEach((idString: any) => {
            let ids: any = '';
            let itemToMove: any = '';
            if (!this.utilManager.checkAndHandlePlus(idString)) {
                ids = idString.split('-');

                ids.forEach((id: any) => {
                    // Tránh sao chép sai các mục - tìm DOM chính xác

                    itemToMove = $(`tr[data-target="${id}`).length ? $(`tr[data-target="${id}`) : ''

                    if (itemToMove != '') {
                        data.push(itemToMove);
                    }
                });
            } else {
                itemToMove = $(`tr[data-target="${idString}`).length ? $(`tr[data-target="${idString}`) : ''

                if (itemToMove != '') {
                    data.push(itemToMove);
                }
            }
        });
        return data;
    }

    public sortGroupsByOrder(data: any[], order: string[]): any[] {
        const sortedGroups: any[] = [];

        // Duyệt qua mảng order để sắp xếp
        order.forEach(orderItem => {
            const groupMatch = data.find(group => {
                // Kiểm tra từng key trong group (none, grouped_1, grouped_2)
                return Object.values(group).some((subGroup: any) => {
                    if (Array.isArray(subGroup) && subGroup.length > 0) {
                        const groupedValue = subGroup[0].grouped;
                        // Nếu grouped khớp với orderItem hoặc id đầu tiên khớp
                        return groupedValue === orderItem ||
                            (groupedValue === subGroup[0].elementId && `${subGroup[0].elementId}-${subGroup[1]?.elementId || ''}` === orderItem);
                    }
                    return false;
                });
            });

            if (groupMatch) {
                sortedGroups.push(groupMatch);
            }
        });

        // Thêm các nhóm không khớp vào cuối (nếu có)
        const remainingGroups = data.filter(group => !sortedGroups.includes(group));
        sortedGroups.push(...remainingGroups);

        return sortedGroups;
    }

    public savePositionStorage(key: any, order: any) {

        const keyData = key;
        //? để mà sort được thì ta phải có 1 mảng data đã được sắp xếp là order
        //giải thích để từ đó ta cs thể sắp xếp lại data trong localstorage
        const keyStorage = this.utilManager.getInvoiceId() + '-main-storage';
        // Lấy dữ liệu hiện tại từ localStorage
        const rawStorageData = CusStorageManager.getFromSessionStorage(keyStorage);
        const storageData = rawStorageData ? JSON.parse(rawStorageData) : {};


        if (!storageData) {
            console.warn(`No data found for key: ${key}`);
            return;
        }

        var filtered: any = '';

        filtered = order.flatMap((group: any) => group.split(/[-+]/));


        // Sắp xếp lại data
        let sortedData: Array<any> = [];

        // Bước 2: Lọc danh sách data theo thứ tự đã cho
        sortedData = filtered
            .map((id: any) => storageData[keyData].find((item: any) => item.elementId === id))
            .filter((item: any) => item); // Loại bỏ phần tử undefined nếu có


        storageData[keyData] = sortedData;

        // Cập nhật lại dữ liệu vào localStorage
        CusStorageManager.saveToSessionStorage(keyStorage, storageData);
    }

  

    //end tiện tích method
    private _filterIdByAccordion1(idAccordion: string, keySections: any, data: any) {
        const keyMapping: { [key: string]: any } = {
            'header-invoice': keySections.header.id,
            'seller-invoice': keySections.seller.id,
            'buyer-invoice': keySections.buyer.id,
            'good-invoice': keySections.goods.id,
            'info-invoice': keySections.payments.id,
            'sign-invoice': keySections.signatures.id,
            'footer-invoice': keySections.footer.id,
        };

        const keyData = keyMapping[idAccordion];
        return { keyData: data[keyData], key: keyData };
    }

    /**  end color spectrum bg and frame and text */

    /** change color frame and bg */
    changeFrameColor(color: any, instance: any): void {
        // Hàm chuyển từ HSL sang RGB
        function hslToRgb(h: any, s: any, l: any) {
            let r, g, b;

            if (s == 0) {
                r = g = b = l; // Màu xám
            } else {
                const hue2rgb = (p: any, q: any, t: any) => {
                    if (t < 0) t += 1;
                    if (t > 1) t -= 1;
                    if (t < 1 / 6) return p + (q - p) * 6 * t;
                    if (t < 1 / 2) return q;
                    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
                    return p;
                };

                const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
                const p = 2 * l - q;
                r = hue2rgb(p, q, h + 1 / 3);
                g = hue2rgb(p, q, h);
                b = hue2rgb(p, q, h - 1 / 3);
            }

            return {
                r: Math.round(r * 255),
                g: Math.round(g * 255),
                b: Math.round(b * 255),
            };
        }

        // Hàm chuyển từ RGB sang HSL
        function rgbToHsl(r: any, g: any, b: any) {
            r /= 255;
            g /= 255;
            b /= 255;
            let max = Math.max(r, g, b),
                min = Math.min(r, g, b);
            let h, s, l = (max + min) / 2;

            if (max == min) {
                h = s = 0; // Màu xám
            } else {
                let d = max - min;
                s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
                switch (max) {
                    case r:
                        h = (g - b) / d + (g < b ? 6 : 0);
                        break;
                    case g:
                        h = (b - r) / d + 2;
                        break;
                    case b:
                        h = (r - g) / d + 4;
                        break;
                }
                if (h != undefined) {
                    h /= 6;
                }
            }
            return { h: h, s: s, l: l };
        }
        // Lấy URL từ background-image
        const container = document.querySelector(".border_frame");
        if (container == null) {
            return;
        }
        const beforeStyles = window.getComputedStyle(container, "::before");
        const backgroundImage = beforeStyles.backgroundImage;

        const imageUrl = backgroundImage.slice(5, -2);
        if (!imageUrl) {
            console.error("Không tìm thấy background-image");
            return;
        }

        // Tải hình ảnh từ background-image
        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.src = imageUrl;

        img.onload = () => {
            // Tạo canvas và thiết lập kích thước
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            if (ctx == null) {
                return;
            }
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;

            // Vẽ ảnh gốc lên canvas
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

            // Lấy dữ liệu pixel
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;

            // Lấy màu từ spectrum
            let rgb = color.toRgb();
            let hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

            // Thay đổi màu sắc từng pixel
            for (let i = 0; i < data.length; i += 4) {
                let r = data[i];
                let g = data[i + 1];
                let b = data[i + 2];

                // Chuyển RGB sang HSL và áp dụng màu mới
                let pixelHsl = rgbToHsl(r, g, b);
                pixelHsl.h = hsl.h; // Gán Hue mới từ màu spectrum
                pixelHsl.s = hsl.s; // Gán Saturation từ spectrum

                // Chuyển ngược HSL -> RGB
                let newRgb = hslToRgb(pixelHsl.h, pixelHsl.s, pixelHsl.l);

                // Cập nhật lại giá trị RGB cho pixel
                data[i] = newRgb.r;
                data[i + 1] = newRgb.g;
                data[i + 2] = newRgb.b;
            }

            // Vẽ lại hình ảnh đã thay đổi lên canvas
            ctx.putImageData(imageData, 0, 0);

            instance.changeColorFrame(canvas.toDataURL())
        };

        img.onerror = () => {
            console.error("Không thể tải hình ảnh từ background-image");
        };
    }

    changeBgColor(color: any, instance: any): void {
        // Hàm chuyển từ HSL sang RGB
        function hslToRgb(h: any, s: any, l: any) {
            let r, g, b;

            if (s == 0) {
                r = g = b = l; // Màu xám
            } else {
                const hue2rgb = (p: any, q: any, t: any) => {
                    if (t < 0) t += 1;
                    if (t > 1) t -= 1;
                    if (t < 1 / 6) return p + (q - p) * 6 * t;
                    if (t < 1 / 2) return q;
                    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
                    return p;
                };

                const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
                const p = 2 * l - q;
                r = hue2rgb(p, q, h + 1 / 3);
                g = hue2rgb(p, q, h);
                b = hue2rgb(p, q, h - 1 / 3);
            }

            return {
                r: Math.round(r * 255),
                g: Math.round(g * 255),
                b: Math.round(b * 255),
            };
        }

        // Hàm chuyển từ RGB sang HSL
        function rgbToHsl(r: any, g: any, b: any) {
            r /= 255;
            g /= 255;
            b /= 255;
            let max = Math.max(r, g, b),
                min = Math.min(r, g, b);
            let h, s, l = (max + min) / 2;

            if (max == min) {
                h = s = 0; // Màu xám
            } else {
                let d = max - min;
                s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
                switch (max) {
                    case r:
                        h = (g - b) / d + (g < b ? 6 : 0);
                        break;
                    case g:
                        h = (b - r) / d + 2;
                        break;
                    case b:
                        h = (r - g) / d + 4;
                        break;
                }
                if (h != undefined) {
                    h /= 6;
                }
            }
            return { h: h, s: s, l: l };
        }
        // Lấy URL từ background-image
        const container = document.querySelector(".bgBox");
        if (container == null) {
            return;
        }
        const beforeStyles = window.getComputedStyle(container, "::before");
        const backgroundImage = beforeStyles.backgroundImage;


        const imageUrl = backgroundImage.slice(5, -2);
        if (!imageUrl) {
            alert("Không tìm thấy background-image")
            return;
        }

        // Tải hình ảnh từ background-image
        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.src = imageUrl;

        img.onload = () => {
            // Tạo canvas và thiết lập kích thước
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            if (ctx == null) {
                return;
            }
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;

            // Vẽ ảnh gốc lên canvas
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

            // Lấy dữ liệu pixel
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;

            // Lấy màu từ spectrum
            let rgb = color.toRgb();
            let hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

            // Thay đổi màu sắc từng pixel
            for (let i = 0; i < data.length; i += 4) {
                let r = data[i];
                let g = data[i + 1];
                let b = data[i + 2];

                // Chuyển RGB sang HSL và áp dụng màu mới
                let pixelHsl = rgbToHsl(r, g, b);
                pixelHsl.h = hsl.h; // Gán Hue mới từ màu spectrum
                pixelHsl.s = hsl.s; // Gán Saturation từ spectrum

                // Chuyển ngược HSL -> RGB
                let newRgb = hslToRgb(pixelHsl.h, pixelHsl.s, pixelHsl.l);

                // Cập nhật lại giá trị RGB cho pixel
                data[i] = newRgb.r;
                data[i + 1] = newRgb.g;
                data[i + 2] = newRgb.b;
            }

            // Vẽ lại hình ảnh đã thay đổi lên canvas
            ctx.putImageData(imageData, 0, 0);

            instance.changeColorBg(canvas.toDataURL())
        };

        img.onerror = () => {
            alert("Không thể tải hình ảnh từ background-image")
        };
    }

    public filterIdByAccordion(idAccordion: any, data: any) {
        const keyData = idAccordion;
        return { keyData: data[keyData] }
    }

    public isCheckLanguage() {
        // Kiểm tra phần tử có class nào đó và kiểm tra xem nó có display: none không
        var isDisplayNone = $("#iv_lb_14").css("display") === "none";

        if (isDisplayNone) {
            return false;
        } else {
            return true;
        }
    }

  
}

