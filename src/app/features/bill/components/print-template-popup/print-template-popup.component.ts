import { AfterViewInit, Component, EventEmitter, Input, Output, VERSION, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { CreateBillRequest, QrcodeRequest } from '../../../../core/models/request/bill/create-bill-request';
import { CKEditorModule } from 'ckeditor4-angular';
import { BillService } from '../../../../core/services/api/bill.service';
import { dataForTemplate } from '../../data';
import { SelectModule } from 'primeng/select';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { billTypes, defaultBankInfor } from 'app/core/constant/constant';
import { AuthService } from 'app/core/services/api/auth.service';
import { ToastModule } from 'primeng/toast';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { firstValueFrom } from 'rxjs';
import { BillDataComponent } from '../../bill-data/bill-data.component';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { notiTime } from '@shared/utils/utils';
import { UnitStore } from 'app/core/stores/unit.store';
import { CusStorageManager } from 'app/core/services/storage.service';
import { NgIf } from '@angular/common';
declare var kendo: any;
declare const CKEDITOR: any; // Khai báo để TypeScript hiểu

@UntilDestroy()
@Component({
  selector: 'app-print-template-popup',
  imports: [
    ButtonModule,
    CKEditorModule,
    FormsModule,
    ReactiveFormsModule,
    InputTextModule,
    DropdownModule,
    ConfirmDialogModule,
    NgIf,
    SelectModule,
    AmButtonComponent,
    ToastModule,
    ConfirmModalComponent
  ],
  templateUrl: './print-template-popup.component.html',
  styleUrl: './print-template-popup.component.css',
  providers: [ConfirmationService],  // PHẢI thêm ConfirmationService
})
export class PrintTemplatePopupComponent implements AfterViewInit {
  // Kendo UI  dùng để thực hiện chèn data vào html hay ho
  @ViewChild("confirmModal") confirmModal!: ConfirmModalComponent;
  @Output() close: EventEmitter<void> = new EventEmitter<void>();
  @Input() isEditMode: boolean = false;
  @Input() fns: any;
  @Input() items: any = null;
  @Input() item: any = null;
  @Input() selectedItem: any = null;

  @Output() loadTpl: EventEmitter<void> = new EventEmitter<void>();
  popupTitle: string = this.isEditMode ? 'Sửa mẫu in' : 'Tạo mới mẫu in';
  name = 'Angular ' + VERSION.major;
  mainMatForm!: FormGroup;
  billForm!: FormGroup;
  availablePlugins!: any[];
  previewHtml: string = '';
  currentItem: any;

  tenMau: string = 'Mẫu 1';

  templates: any = [
    { id: 1, name: 'Chọn mẫu gợi ý', value: 0 },

  ]

  bankData: any;
  selectedBank: any;
  stkUser: any;
  isUseQrCode: any = false;
  base64Logo: any = "";

  base64LogoQrTemp: any = "";
  base64ImageLogoQr: any = "";

  updatedData: any;
  editData: any;
  content: any;
  dataForTemp: any;
  currentDonVi: any;
  selectedTemplate: any;
  //luồng dynamic mẫu
  /**
   * client gọi một mẫu vs id là 1 
   * trên server trả về content html của mẫu đó 
   * client hiển thị lên ckeditor
   * client lấy mâu đó đi tạo mẫu cú pháp kendo để chèn data động vào đó rồi preview lên html cơ
   * rồi chèn vào frame in html 
   */

  get ckeditorTextFormElement() { return this.mainMatForm.get('ckeditor_text'); }

  ckEditorConfig: any = {
    allowedContent: true,
    removePlugins: 'resize',
    height: 447,
    toolbar: [
      ['Source', 'Templates', 'Bold', 'Italic', 'Underline', 'Strike', 'Subscript', 'Superscript', '-', 'CopyFormatting', 'RemoveFormat',],
      ['Cut', 'Copy', 'Paste', 'PasteText', 'PasteFromWord', '-', 'Undo', 'Redo'],
      ['-', 'Replace', '-', 'SelectAll', '-', '-'],
      ['NumberedList', 'BulletedList', '-', 'Outdent', 'Indent', '-', 'Blockquote', 'CreateDiv', '-', 'JustifyLeft', 'JustifyCenter', 'JustifyRight', 'JustifyBlock', '-', 'BidiLtr', 'BidiRtl'],
      ['Link', 'Unlink', 'Anchor'],
      ['Image', 'Table', 'HorizontalRule', 'Smiley', 'SpecialChar', 'PageBreak', 'Iframe', 'UploadImage', 'UploadBanner',],
      ['Styles', 'Format', 'Font', 'FontSize'],
      ['TextColor', 'BGColor'],
      ['Maximize', 'ShowBlocks']
    ],
    on: {

    }
  }

  constructor(private messageService: MessageService,
    private donViStore: UnitStore,
    private keyGaimStore: KeygaimStore,
    private billdDataComponent: BillDataComponent,
    private authService: AuthService, private formBuilder: FormBuilder, private confirmationService: ConfirmationService, private billService: BillService) {
    this.dataForTemp = CusStorageManager.getFromSessionStorage("donvi");

  }


  async ngOnInit() {
    this.getBanks();
    // this.keyGaimStore.getConfigQrcodeInfo("QRCODE_INFO")
    this.donViStore.getDetailUnit();

    this.setupMainMatForm(this.item);
    this.setupViewForm();

    if (this.isEditMode) {
      this.tenMau = this.item?.Name;
      this.base64Logo = this.item?.LogoBase64 != '' ? this.item?.LogoBase64 : '';
      this.base64ImageLogoQr = this.item?.LogoQrBase64 != '' ? this.item?.LogoQrBase64 : '';
    }

    this.popupTitle = this.isEditMode ? 'Sửa mẫu in' : 'Tạo mới mẫu in';
    var isSetBill = await firstValueFrom(this.keyGaimStore.qrcodeInfo$);
    if (isSetBill?.TK_QRCODE != "" && isSetBill?.NH_QRCODE != "") {
      await this.initQrcode();
    }

  }

  getBanks() {
    this.billService.getBanks().pipe(untilDestroyed(this)).subscribe({
      next: (response) => {
        this.bankData = response.Data;

        if (this.isEditMode) {
          //xử lý chọn select tài khoản ngân hàng và lấy stk hiển lên ở đây
          //thực hiện xử lý checked qr thanh toán nếu có

          this.bankData.find((item: any) => {
            if (item.code == this.item.BankCode) {
              this.selectedBank = item;
              this.stkUser = this.item.Stk;
              this.isUseQrCode = true;
            }
          })

        }

      },
      error: (err) => {
        // thi.notificationService.showToast("Lỗi", "Lưu thất bại", 'error');
      }
    });
  }

  ngAfterViewInit() {
    // Gắn CKEDITOR global (nếu CKEditor 4 Angular đã tạo instance)
    if ((window as any).CKEDITOR === undefined && (window as any).CKEDITOR) {
      (window as any).CKEDITOR = (window as any).CKEDITOR;
    }
  }

  setupViewForm() {
    this.templates = this.items?.data;
    this.selectedTemplate = this.selectedItem;
  }

  setupMainMatForm(item: any): boolean {
    const result = false;
    this.setCurrentMatForm(item);    
    this.mainMatForm = this.createMainMatForm();
    return result;
  }

  setCurrentMatForm(item: any) {
    this.currentItem = item;

  }

  createMainMatForm(): FormGroup {
    let result = null;
    const formBuilderItem: any = {};

    formBuilderItem['ckeditor_text'] =
      [this.currentItem?.Content]

    result = this.formBuilder.group(formBuilderItem);
    return result;
  }

  onMainMatFormNgSubmit($event: any): boolean {
    const result = true;
    return result;
  }

  async onCkEditorReady(editor: any) {
    const result = true;

    this.dataForTemp = {
      ...this.dataForTemp,
    }

    if (this.base64Logo != '' && this.base64Logo != undefined) {
      this.dataForTemp = {
        ...this.dataForTemp,
        Logo_DonVi: `<img src="${this.base64Logo}" style="max-width: 150px;" />`,
      }
    }
    if (this.base64ImageLogoQr != '' && this.base64ImageLogoQr != undefined) {
      var qrBase64 = await this.billdDataComponent.generateQrCode(this.base64ImageLogoQr);
      this.base64LogoQrTemp = `${qrBase64}`;
      this.dataForTemp = {
        ...this.dataForTemp,
        Ma_QR: `<img src="data:image/png;base64,${qrBase64}"  width="128px" heigh="128px;" />`
      }
    }
    this.getFullHtmlDocument(this.dataForTemp);

    return result;
  }

  async onEditorChange(event: any) {
    await this.updatePreviewContentOnly(event);
  }

  getFullHtmlDocument(data?: any) {
    const bodyContent = this.ckeditorTextFormElement?.value || '';
    const result = this.renderTemplate(bodyContent, data);
    const widthStyle = this.getPreviewStyle(this.currentItem);
    const fullHtml = `
      <html>
        <head>
          <style>
          html{
            width: ${widthStyle.width};
            margin: 0 auto;
          }
            .printBox {
                font-family: Arial, sans-serif;
                font-size: 11px;
            }
            table {
                page-break-inside: auto;
                border-collapse: collapse;
            }
            table td {
                word-wrap: break-word;
                word-break: break-all;
            }
            tr {
                page-break-inside: avoid;
                page-break-after: auto;
            }
            img {
                max-width: 100%;
                height: auto;
            }
          </style>
        </head>
        <body>
          ${result}
        </body>
      </html>
    `;
    // Chèn HTML vào iframe
    const iframe = document.getElementById('previewFrame') as HTMLIFrameElement;

    if (iframe?.contentDocument) {
      iframe.srcdoc = fullHtml;
    }
  }

  updatePreviewContentOnly($event: any) {
    const editorData = $event.editor.getData();
    let appendData = this.renderTemplate(editorData, this.dataForTemp);
    const widthStyle = this.getPreviewStyle(this.currentItem);
    const htmlWidth = ` html{
            width: ${widthStyle.width};
            margin: 0 auto;
     }`
    appendData = appendData.replace(
      /<style[^>]*>([\s\S]*?)<\/style>/i,
      (match: any, cssContent: any) => {
        return `<style>${cssContent}\n${htmlWidth}</style>`;
      }
    );
    const iframe = document.getElementById('previewFrame') as HTMLIFrameElement;
    if (iframe?.contentDocument?.body) {
      iframe.contentDocument.body.innerHTML = appendData;
    }
  }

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
              .replace('{Ten_HangHoa}', '#= escapeHtml(Items[i].Ten_HangHoa) #')
              .replace('{STT}', '#= i + 1 #')
              .replace('{Ma_Hang}', '#= escapeHtml(Items[i].Ma_Hang) #')
              .replace('{DVT}', '#= escapeHtml(Items[i].DVT) #')
              .replace('{SL}', `#= kendo.toString(Items[i].SL, '') #`)
              .replace('{DonGia}', `#= formatNumber(Items[i].DonGia) #`)
              .replace('{Thue_Vat}', `#= formatNumber(Items[i].Thue_Vat) #`)
              .replace('{Tien_Thue}', `#= formatNumber(Items[i].Tien_Thue) #`)
              // .replace('{Chiet_Khau}', `#= Items[i].Giam_Gia #`)
              .replace(
                '{Don_Gia_Chiet_Khau}',
                `# if (!Items[i].Giam_Gia || Items[i].Giam_Gia <= 0) { #
                   #= formatNumber(Items[i].DonGia) #
                 # } else { #
                   #= formatNumber(Items[i].DonGia - Items[i].Giam_Gia) #
                 # } #`
              )
              // .replace(
              //   '<span style="text-decoration: line-through;">{Don_Gia_Goc}</span>',
              //   `# if (Items[i].Giam_Gia ) { #
              //      <span style="text-decoration: line-through;">#= formatNumber(Items[i].Price) #</span>
              //    # } #`
              // )
              .replace('{DonGia}', `# if (!Items[i].Giam_Gia || Items[i].Giam_Gia <= 0) { # #= formatNumber(Items[i].DonGia) # # } else { # #= formatNumber(Items[i].DonGia - Items[i].Giam_Gia) # # } #`)
              .replace('{ThanhTien}', `#= formatNumber((Items[i].DonGia - (Items[i].Giam_Gia ? Items[i].Giam_Gia : 0)) * Items[i].SL) #`);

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

      return `#= formatNumber(data['${key}']) #`;
    });

    // Gộp lại phần <style> vào template
    if (styleContent) {
      kendoTemplate = kendoTemplate.replace('<!-- STYLE_PLACEHOLDER -->', styleContent);
    }
    return kendoTemplate;
  }

  renderTemplate(html: string, data?: any) {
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

    var dataTemplate = data != null && data != undefined && data != "" ? data : CusStorageManager.getFromSessionStorage("donvi");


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

  // Hàm định dạng giá
  // formatNumber(number: number): string {
  //   if (typeof number === 'number') {
  //     return kendo.toString(number, '#,##0');

  //   }
  //   return number || '';
  // }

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


  closeModal() {
    this.close.emit();
  }

  confirmDelete() {
    this.confirmationService.confirm({
      message: 'Bạn có chắc chắn muốn xóa?',

      header: 'Xác nhận',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Đồng ý',
      rejectLabel: 'Hủy',
      accept: () => {
        this.billService.deleteBill([this.item?.data[0].id]).pipe(untilDestroyed(this)).subscribe({
          next: (response) => {
            this.loadTpl.emit();
            this.closeModal();
          },
          error: (err) => {
            // thi.notificationService.showToast("Lỗi", "Lưu thất bại", 'error');
            console.log('Lưu thất bại rồi');

          }
        });
        // Xử lý khi người dùng đồng ý
      },
      reject: () => {
        console.log('Đã hủy xóa');
        // Xử lý khi người dùng từ chối
      }
    });
  }

  onSubmit() {
    this.save();
  }

  save() {
    const bodyContent = this.ckeditorTextFormElement?.value || '';

    //về sau ta lấy động cái type đó nha vì sao lại vậy vì Cái BH có thể  hóa đơn , hóa đơn sửa chữa, giao hàng, trả hàng....
    const request: CreateBillRequest = {
      name: this.tenMau,
      content: bodyContent,
      type: billTypes[0],
      userId: parseInt(this.authService.getUserIdFromToken()!),
      pageSize: this.currentItem.pageSize,
      // BankInfo: this.isUseQrCode?this.selectedBank:"",
      BankBin: this.isUseQrCode ? this.selectedBank.bin : "",
      BankCode: this.isUseQrCode ? this.selectedBank.code : "",
      Stk: this.isUseQrCode ? this.stkUser : "",
      LogoBase64: this.base64Logo,
      LogoQrcodeBase64: this.base64ImageLogoQr
    }


    if (this.isEditMode) {
      this.billService.updateBill(this.item.Id, request).pipe(untilDestroyed(this)).subscribe({
        next: (response) => {
          this.loadTpl.emit();
          this.closeModal();
        },
        error: (err) => {
          // thi.notificationService.showToast("Lỗi", "Lưu thất bại", 'error');
          console.log('Lưu thất bại rồi');

        }
      });
    } else {

      this.billService.createBill(request).pipe(untilDestroyed(this)).subscribe({
        next: (response) => {
          this.loadTpl.emit();
          this.closeModal();
        },
        error: (err) => {
          console.log('Lưu thất bại rồi');
        }
      });
    }
  }

  handleChange($event: any) {
    this.isUseQrCode = $event;
  }

  handleChangeTemplate(event: any) {
    //lấy id đc chọn     
    const billId = event?.value?.Id;

    //rồi lọc lấy item từ data đã call api 
    //ta can call api to get the last data
    const selectedItem = this.items?.data.find((item: any) => item.Id == billId);

    //rồi ta gán item cho cái data tương ứng với cái id đó 
    //xong cập nhật set up view form cho nó
    this.setupMainMatForm(selectedItem);
  }

  getPreviewStyle(item: any): any {
    switch (item?.pageSize) {
      case '80':
        return {
          width: '80mm',
        };
      // case 'A5':
      //   return {
      //     width: '148mm', // chuẩn khổ A5
      //   };
      // case 'A4':
      //   return {
      //     width: '210mm', // chuẩn khổ A4
      //   };
      default:
        return {
          width: '100%',
        };
    }
  }

  handleSelectBank($event: any) {
    this.selectedBank = $event.value;
  }

  uploadLogo() {
    const fileInput = document.getElementById('logo_upload') as HTMLInputElement;
    fileInput?.click();
  }

  onLogoSelected(event: any) {
    var $fileInput = $("#logo_upload");
    const files = event.target.files;
    const file = event.target.files[0];
    const _this = this;
    if (!this.validateImage(files, $fileInput)) {
      return;
    }
    //validate anh
    if (file) {
      const reader = new FileReader();

      reader.onload = function (e: any) {
        const base64String = e.target.result;
        //perform image here
        _this.dataForTemp = {
          ..._this.dataForTemp,
          Logo_DonVi: `<img src="${base64String}" style="max-width: 150px;" />`,
        };

        if (_this.base64ImageLogoQr != '') {
          _this.dataForTemp = {
            ..._this.dataForTemp,
            Ma_QR: `<img src="data:image/png;base64,${_this.base64LogoQrTemp}"  width="128px" heigh="128px;" />`
          }
        }
        _this.base64Logo = base64String;
        _this.dataForTemp = _this.dataForTemp;
        _this.getFullHtmlDocument(_this.dataForTemp)
      };

      reader.readAsDataURL(file);
    }
  }


  uploadLogoQr() {
    const fileInput = document.getElementById('logoqr_upload') as HTMLInputElement;
    fileInput?.click();
  }

  async initQrcode() {
    //check if template contains Ma_QR then create qrcode
    var bankInfor: any = "1";

    var tk_qrcode = defaultBankInfor.tk_qrcode;
    var nh_qrcode = defaultBankInfor.nh_qrcode;
    var ten_tkqrcode = defaultBankInfor.ten_tkqrcode;
    var bankCode = '';
    var bankBin = '';
    let bankData: any = []


    const respo = await firstValueFrom(this.billService.getBanks());
    bankData = respo.Data;
    bankBin = nh_qrcode.split('-')[0].trim();

    var code = bankData.filter((x: any) => x.bin == bankBin);
    if (code?.length > 0) {
      bankCode = code[0]?.code;
    }

    this.keyGaimStore.qrcodeInfo$.pipe(untilDestroyed(this)).subscribe(item => {

      if (item?.TK_QRCODE != '') {
        tk_qrcode = item?.TK_QRCODE
      }
      if (item?.NH_QRCODE != '') {
        nh_qrcode = item?.NH_QRCODE;
      }
      if (item?.TEN_TK_QRCODE != '') {
        ten_tkqrcode = item?.TEN_TK_QRCODE;
      }
      bankBin = nh_qrcode.split('-')[0].trim();

      var code = bankData.filter((x: any) => x.bin == bankBin);
      if (code?.length > 0) {
        bankCode = code[0]?.code;
      }

    })



    //validate anh
    //gội api generate qrcode here á
    const req: QrcodeRequest = {
      BankBin: bankBin,
      BankCode: bankCode,
      BankAccountNumber: tk_qrcode,
      Description: '',
      TotalAmount: 0,
      LogoBase64: "",
    }

    //
    const response = await firstValueFrom(this.billService.generateQrcode(req));
    //thực hiện gọi api để tạo qrcode demo có gắn logo vào ý
    if (response.StatusCode == 200) {
      //perform image here
      this.dataForTemp = {
        ...this.dataForTemp,
        Ma_QR: `<img src="data:image/png;base64,${response.Data}"  width="128px" heigh="128px;" />`
      };
      if (this.base64Logo != '') {
        this.dataForTemp = {
          ...this.dataForTemp,
          Logo_DonVi: `<img src="${this.base64Logo}" style="max-width: 150px;" />`,
        }
      }
      this.base64ImageLogoQr = response.Data;
      this.base64LogoQrTemp = "";
      this.getFullHtmlDocument(this.dataForTemp)
    } else {
      this.messageService.add({
        severity: 'error',
        summary: 'Lỗi server',
        detail: "Lỗi hệ thống",
        life: notiTime
      });

      return;
    }

  }

  async onLogoQrSelected(event: any) {
    var $fileInput = $("#logoqr_upload");
    const files = event.target.files;
    const file = event.target.files[0];
    const _this = this;
    if (!this.validateImage(files, $fileInput)) {
      return;
    }

    //perform call api  get infor config

    //if co thi generate
    var bankInfor: any = "1";

    var tk_qrcode = defaultBankInfor.tk_qrcode;
    var nh_qrcode = defaultBankInfor.nh_qrcode;
    var ten_tkqrcode = defaultBankInfor.ten_tkqrcode;
    var bankCode = '';
    var bankBin = '';
    let bankData: any = []


    const respo = await firstValueFrom(this.billService.getBanks());
    bankData = respo.Data;

    bankBin = nh_qrcode.split('-')[0].trim();

    var code = bankData.filter((x: any) => x.bin == bankBin);
    if (code?.length > 0) {
      bankCode = code[0]?.code;
    }

    this.keyGaimStore.qrcodeInfo$.pipe(untilDestroyed(this)).subscribe(item => {
      if (item?.TK_QRCODE != '') {
        tk_qrcode = item?.TK_QRCODE
      }
      if (item?.NH_QRCODE != '') {
        nh_qrcode = item?.NH_QRCODE;
      }
      if (item?.TEN_TK_QRCODE != '') {
        ten_tkqrcode = item?.TEN_TK_QRCODE;
      }

      bankBin = nh_qrcode.split('-')[0].trim();

      var code = bankData.filter((x: any) => x.bin == bankBin);
      if (code?.length > 0) {
        bankCode = code[0]?.code;
      }

    })



    //validate anh
    let updatedData = {}
    if (bankInfor != null) {

      const reader = new FileReader();

      reader.onload = async function (e: any) {
        const base64String = e.target.result;
        const pureBase64 = base64String.split(',')[1];

        //gội api generate qrcode here á
        const req: QrcodeRequest = {
          BankBin: bankBin,
          BankCode: bankCode,
          BankAccountNumber: tk_qrcode,
          Description: '',
          TotalAmount: 0,
          LogoBase64: pureBase64,
        }

        //
        const response = await firstValueFrom(_this.billService.generateQrcode(req));
        //thực hiện gọi api để tạo qrcode demo có gắn logo vào ý
        if (response.StatusCode == 200) {
          //perform image here
          _this.dataForTemp = {
            ..._this.dataForTemp,
            Ma_QR: `<img src="data:image/png;base64,${response.Data}"  width="128px" heigh="128px;" />`
          };
          if (_this.base64Logo != '') {
            _this.dataForTemp = {
              ..._this.dataForTemp,
              Logo_DonVi: `<img src="${_this.base64Logo}" style="max-width: 150px;" />`,
            }
          }
          _this.base64ImageLogoQr = base64String;
          _this.base64LogoQrTemp = response.Data;
          _this.dataForTemp = _this.dataForTemp;
          _this.getFullHtmlDocument(_this.dataForTemp)
        } else {
          _this.messageService.add({
            severity: 'error',
            summary: 'Lỗi server',
            detail: "Lỗi hệ thống",
            life: notiTime
          });

          $fileInput.val('');
          return;
        }
      };

      reader.readAsDataURL(file); // Chuyển file sang Base64
      //gan anh cho preview

      //gan anh vao 1 base64 de gui len server luu lai

    }
  }
  onShowModal() {
    if (this.isEditMode == true && this.fns['isUpdate'] == false) {
      this.messageService.add({
        severity: 'error',
        summary: 'Thất bại',
        detail: 'Bạn không có quyền cập nhật bill',
        life: notiTime
      });
      return;
    }

    if (this.isEditMode == true) {
      this.content = "Bạn có chắc chắn muốn cập nhật bill này không?";
    } else {
      this.content = "Bạn có chắc chắn muốn thêm mới bill này không?";
    }

    this.confirmModal.open();
  }

  validateImage(files: any, $fileInput: any) {
    if (!files || files.length === 0) return;
    const maxSize = 1 * 1024 * 1024;
    const allowedTypes = ['image/png', 'image/jpg', 'image/jpeg'];

    if (!allowedTypes.includes(files[0].type)) {
      this.messageService.add({
        severity: 'error',
        summary: 'Upload thất bại',
        detail: "Tệp phải là định dạng png, jpg, jpeg",
        life: notiTime
      });
      $fileInput.val('');
      return false;
    }

    if (files[0].size > maxSize) {
      this.messageService.add({
        severity: 'error',
        summary: 'Upload thất bại',
        detail: "Kích thước file phải bé hơn hoặc bằng 1MB",
        life: notiTime
      });

      $fileInput.val('');
      return false;
    }
    return true;
  }
}

export class RenderPreview {

}