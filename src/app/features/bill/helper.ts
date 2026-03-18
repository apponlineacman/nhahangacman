import { defaultBankInfor } from "app/core/constant/constant";
import { dataForTemplate } from "./data";
import { firstValueFrom } from "rxjs";
import { BillService } from "app/core/services/api/bill.service";
import { QrcodeRequest } from "app/core/models/request/bill/create-bill-request";
import { CusStorageManager } from "app/core/services/storage.service";

declare var kendo: any;


export class RenderPreviewUtils {


    //xử lý động 1 chút cho 1 mẫu có nhièu for qui định bởi data hardcode fix cứng đó
    convertToKendoTemplate(html: string): string {
        function replaceForLoop(template: string): string {
            // Tìm và thay thế phần mã # for ( ... ) # trong template
            const result = template.replace(/#\s*for\s*\(.*?\)\s*{.*?#\s*}\s*#/gs, (match) => {
                return match
                    .replace(/&lt;/g, '<')
                    .replace(/&gt;/g, '>')
                    .replace(/&amp;/g, '&');
            });

            return result;
        }

        function replaceProductGroupsWithSecondCase(template: string): string {
            const parser = new DOMParser();
            const doc = parser.parseFromString(template, 'text/html');

            // Tìm tất cả <td> chứa {STT}
            const tds = doc.querySelectorAll('td');

            tds.forEach((td: any) => {
                if (td.textContent.includes("{STT}")) {
                    const tr = td.closest('tr');

                    if (tr) {
                        const newTrHTML = tr.outerHTML
                            // .replace('{Ten_Hang_Hoa_Don_Gian}', '#= escapeHtml(Items[i].Ten_Hang_Hoa_Don_Gian) #')
                            .replace('{Ten_HangHoa}', '#= escapeHtml(Items[i].Ten_HangHoa) #')
                            .replace('{STT}', '#= i + 1 #')
                            .replace('{Ma_Hang}', '#= escapeHtml(Items[i].Ma_Hang) #')
                            .replace('{DVT}', '#= escapeHtml(Items[i].DVT) #')
                            .replace('{SL}', `#= kendo.toString(Items[i].SL, '') #`)
                            .replace('{DonGia}', `#= formatNumber(Items[i].DonGia) #`)
                            .replace('{Thue_Vat}', `#= formatNumber(Items[i].Thue_Vat) #`)
                            .replace('{Tien_Thue}', `#= formatNumber(Items[i].Tien_Thue) #`)
                            .replace('{Chiet_Khau}', `#= Items[i].Giam_Gia #`)
                            .replace(
                                '{Don_Gia_Chiet_Khau}',
                                `# if (!Items[i].Giam_Gia || Items[i].Giam_Gia <= 0) { #
                    #= formatNumber(Items[i].DonGia) #
                  # } else { #
                    #= formatNumber(Items[i].DonGia - Items[i].Giam_Gia) #
                  # } #`
                            )
                            //             .replace(
                            //                 '<span style="text-decoration: line-through;">{Don_Gia_Goc}</span>',
                            //                 `# if (Items[i].Giam_Gia ) { #
                            //     <span style="text-decoration: line-through;">#= formatNumber(Items[i].Price) #</span>
                            //   # } #`
                            //             )
                            .replace('{DonGia}', `# if (!Items[i].Giam_Gia || Items[i].Giam_Gia <= 0) { # #= formatNumber(Items[i].DonGia) # # } else { # #= formatNumber(Items[i].DonGia - Items[i].Giam_Gia) # # } #`)
                            .replace('{ThanhTien}', `#= formatNumber(Items[i].ThanhTien) #`);
                        // (Items[i].Price - (Items[i].Giam_Gia ? Items[i].Giam_Gia : 0)) * Items[i].So_Luong
                        const result = `# for (var i = 0; i < Items.length; i++) { # 
             ${newTrHTML} 
           # } #`;

                        tr.outerHTML = result;
                    } else {
                        console.warn('Không tìm thấy <tr> bao quanh <td>');
                    }
                }
            });

            return replaceForLoop(doc.body.innerHTML);
        }

        function replaceProductGroupsWithFirstCase(template: string): string {
            const regex =
                /(<tr>\s*<td[^>]*colspan="3"[^>]*>[\s\S]*?{Ten_HangHoa}[\s\S]*?<\/tr>)((?:\s*<tr>(?![\s\S]*?{Ten_HangHoa})[\s\S]*?<\/tr>)*)/g;

            return template.replace(regex, (match: any, headerRow: any, followingRows: any) => {
                return `# for (var i = 0; i < Items.length; i++) { #
       ${headerRow.replace('{Ten_HangHoa}', '#= escapeHtml(Items[i].Ten_HangHoa) #')}
       ${followingRows
                        .replace('{DonGia}', '# if (!Items[i].Giam_Gia || Items[i].Giam_Gia <= 0) { # #= formatNumber(Items[i].DonGia) # # } else { # #= formatNumber(Items[i].DonGia - Items[i].Giam_Gia) # # } #')
                        .replace(
                            '<span style="text-decoration: line-through;">{Don_Gia_Goc}</span>',
                            `# if (Items[i].Giam_Gia ) { #
                  <span style="text-decoration: line-through;">#= formatNumber(Items[i].DonGia) #</span>
                # } #`
                        )
                        .replace('{SL}', `#= kendo.toString(Items[i].SL, 'n2') #`)
                        .replace('{Thue_Vat}', `#= formatNumber(Items[i].Thue_Vat) #`)
                        .replace('{Tien_Thue}', `#= formatNumber(Items[i].Tien_Thue) #`)
                        .replace(
                            '{ThanhTien}',
                            '#= formatNumber((Items[i].DonGia - (Items[i].Giam_Gia?Items[i].Giam_Gia:0)) * Items[i].SL) #'
                        )}
       # } #`;
            });
        }

        let content = html;
        // Tách phần <style> và nội dung HTML
        const styleRegex = /<style[^>]*>[\s\S]*?<\/style>/i;

        const styleMatch = content.match(styleRegex);

        let styleContent = styleMatch ? styleMatch[0] : '';

        // Loại bỏ phần <style> khỏi nội dung để xử lý placeholder
        if (styleMatch) {
            content = html.replace(styleRegex, '<!-- STYLE_PLACEHOLDER -->');
        }

        //ta phải qui định là mẫu bh thì cs chỗ này đọng nè thì ta sẽ xử lsy thêm foreach vào trong đó
        const regex = /<tr\b[^>]*>[\s\S]*?<td\b[^>]*>[\s\S]*?\{STT\}[\s\S]*?<\/td>[\s\S]*?<\/tr>/g;

        const isMatchCase = html.match(regex);
        let kendoTemplate = '';

        if (isMatchCase != null) {
            kendoTemplate = replaceProductGroupsWithSecondCase(content);
        } else {
            kendoTemplate = replaceProductGroupsWithFirstCase(content);
        }

        kendoTemplate = kendoTemplate.replace(/\{([^#}]+)\}/g, (match, key) => {
            if (key === 'Tieu_De_In_HOA_ĐON_BAN_HANG') {
                return `#= data.Tieu_De_In || 'HÓA ĐƠN BÁN HÀNG' #`;
            }
            if (key === 'Nam') {
                return `#= data['${key}'] #`;
            }
            return `#= formatNumber(data['${key}']) #`;
        });

        // Gộp lại phần <style> vào template
        if (styleContent) {
            kendoTemplate = kendoTemplate.replace('<!-- STYLE_PLACEHOLDER -->', styleContent);
        }
        return kendoTemplate;
    }

    renderTemplate(html: string, data?: any): string {
        // Chuyển đổi HTML gốc thành Kendo Template
        let kendoTemplateString = this.convertToKendoTemplate(html);
        kendoTemplateString = this.convertHexColorsToRgb(kendoTemplateString);

        // Tạo script tag động
        const script = document.createElement('script');
        script.id = 'invoiceTemplate';
        script.type = 'text/x-kendo-template';
        script.innerHTML = kendoTemplateString;
        document.body.appendChild(script);
        var dataTemplate = data != null && data != undefined && data != "" ? data : CusStorageManager.getFromSessionStorage("donvi");

        // Biên dịch và hiển thị template
        const template = kendo.template(kendoTemplateString);
        // var dataTemplate = data != null && data != undefined ? data : dataForTemp;

        const result = template({
            ...dataTemplate,
            escapeHtml: this.escapeHtml,
            formatNumber: this.formatNumber,
            kendo: kendo
        });

        // Xóa script tag sau khi sử dụng
        document.body.removeChild(script);
        return result;
    }

    renderTemplateDynamic(html: string, data: any): string {
        // Chuyển đổi HTML gốc thành Kendo Template
        let kendoTemplateString = this.convertToKendoTemplate(html);
        kendoTemplateString = this.convertHexColorsToRgb(kendoTemplateString);

        // Tạo script tag động
        const script = document.createElement('script');
        script.id = 'invoiceTemplate';
        script.type = 'text/x-kendo-template';
        script.innerHTML = kendoTemplateString;
        document.body.appendChild(script);

        // Biên dịch và hiển thị template
        const template = kendo.template(kendoTemplateString);

        const result = template({
            ...data,
            escapeHtml: this.escapeHtml,
            formatNumber: this.formatNumber,
            kendo: kendo
        });

        // Xóa script tag sau khi sử dụng
        document.body.removeChild(script);
        return result;
    }
    convertHexColorsToRgb(html: string): string {
        return html.replace(/style="[^"]*color:\s*(#(?:[0-9a-fA-F]{3}){1,2})[^"]*"/g, (match, hex) => {
            const rgb = this.hexToRgb(hex);
            return match.replace(hex, rgb);
        });
    }

    hexToRgb(hex: string): string {
        hex = hex.replace(/^#/, '');
        if (hex.length === 3) {
            hex = hex.split('').map(char => char + char).join('');
        }
        const bigint = parseInt(hex, 16);
        const r = (bigint >> 16) & 255;
        const g = (bigint >> 8) & 255;
        const b = bigint & 255;
        return `rgb(${r}, ${g}, ${b})`;
    }

    escapeHtml(text: string): string {
        if (!text) return '';
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }


    formatNumber(number: number): string {
        // if (typeof number === 'number') {
        //     return kendo.toString(number, '#,##0');
        // }
        // return number || '';
        if (typeof number === 'number') {
            return new Intl.NumberFormat('vi-VN').format(number);
        }

        return number || '';
    }


}
