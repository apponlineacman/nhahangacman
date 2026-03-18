import { Directive, EventEmitter, HostListener, Inject, Input, Output } from '@angular/core';
import { IInvoiceCore } from '../../services/features/invoice/core/invoice-core.interface';
import { IInvoiceEditor } from '../../services/features/invoice/interfaces/invoice-editor.interface';
import { InvoiceEditorService } from '../../services/features/invoice-editor.service';
import { UtilManager } from '../../services/features/invoice/invoice-util.service';


declare var $: any; 

@Directive({
  selector: '[appLogo]'
})
export class LogoDirective {
  @Input() logoOptions: string = '-1';
  @Output() urlSelected: EventEmitter<OutputEmit> = new EventEmitter<OutputEmit>();
  invoiceCore!:IInvoiceCore;

  constructor(@Inject(InvoiceEditorService) private invoiceApp: IInvoiceEditor) {
    this.invoiceCore  = invoiceApp.initInvoice();
   }

  @HostListener('click', ['$event']) onClick(event: MouseEvent): void {
    if (this.logoOptions == "upload") {
      this.uploadLogo();
    } else if (this.logoOptions == 'delete') {
      this.deleteLogo();
    }
  }

  uploadLogo(): void {
    const _this = this;
    $('#fileInput').val(null); 

    $("#fileInput").trigger("click");

    $('#fileInput')
      .off("change")
      .on("change", async function (event: any) {
        const file = event.target.files?.[0];
        
        if (!file) {
          return;
        }

        const isValidImage = await UtilManager.validateImage(file);

        if (!isValidImage) {
          alert('ảnh phải có định dạng là png, jpg, jpeg và có size 5KB - 10MB!')
          return;
        }

        const reader = new FileReader();

        reader.onload = function (e: ProgressEvent<FileReader>) {
          const base64String = e.target?.result; 
          if (typeof base64String === "string") {
            if (_this.invoiceCore && typeof _this.invoiceCore.changeLogoFromUpload === "function") {
              _this.invoiceCore.changeLogoFromUpload(base64String);
            }
            const output = {
              url: base64String
            }
            _this.urlSelected.emit(output);
          }
        };

        reader.readAsDataURL(file);
      });
  }

  deleteLogo(): void {
    const ouput = {
      url: 'data:image/jpeg;base64,iVBORw0KGgoAAAANSUhEUgAAAiQAAAD6CAMAAACmhqw0AAAA+VBMVEUAAAD29u3u7unt7ent7enu7uju7uihoqCio6Gio6KjpKOkpaSmpqSmp6WoqKaqq6mqq6qrq6qsrautrauur62wsa6xsa+xsrCys7GztLK0tbK1trS2t7S3t7W4uba5ure6u7e7vLm8vbu9vrvAwL3Awb3DxMHFxcPGxsPHx8TIycXLzMjLzMnMzMnNzsrPz8vP0MzQ0M3S0s/U1NDV1dLX19TY2NTY2NXZ2dba2tXb29bc3Nfc3Njc3dnd3dre3tre39vg4Nvh4dzi4t3i4t7j497k5N/k5ODl5eDl5eHl5uLm5uHn5+Lo6OPp6eTq6uXr6+bs7Oft7eh54KxIAAAAB3RSTlMAHKbl5uztvql9swAABA1JREFUeNrt3VlT01AYgOG0oEEE910URNzFBVFcqCgKirLU/P8fI3QYbEOSdtrMyJzzvHfMlFx833NBQuY0SRrN8UwqabzZSJLGaYNQVacaSdMUVF0zGTMEVTeWmIH6BYkgESSCRJAIEkEiSCRIBIkgESSCRJAIEkEiQSJIBIkgESSCRJAIEgkSQSJIBIkgESSCRJBIkAgSQSJIBIkgESSCRIJEkAgSQSJIBIkgkSARJIJEkAgSQSJIBIkEiSARJIJEkAgSQSJIJEgEiSARJIJEkAgSQSJBIkgEiSARJIJEkAgSCRJBIkgEiSARJIJEgkSQ5PvxbdS+tyEJuZVb0+noTV579geSQGs/SOvqxiYkYfYwra+rbUhC7NNEjUjSJ5CE2P06jaTnIAmxKwe7vb468t3N14WOki1IAuzMwWrf1HCh3Q6S95AEWGe1b0/WlSCBBBJIIAkdSXvt1aNXa21IICld7dJU5+epJUggKV7tzuzRA4/ZHUggKVrtfNdjsXlIIClY7XLPw9NlSCA5vtqLPUguQgLJsdX+zv0fZhsSSPKrXckhWSn5jV8zG5DEiuR1DsnrEiOX0vMbkESKZDWHZLXMSFqsBJIIkOz1vn40sVdqpFgJJDHc3dzsQXKzwkihEkhiQLI+2f3y+3qVkSIlkMSAJFvsQrJYbaRACSRRIMlenj0UcPZlPyPHlUASB5Jsc+7cwevMc5v9jRxTAkkkSPbb+riVZYMYySuBJB4kJRUYySmBJHYkhUZ6lUASOZISIz1KIIkbSamRbiWQxIZkvT2YkS4lkESGpDV9tz2YkX9KIIkLSWs6TY+U9DFypASSqJC0OicfHSrpa2T/k5BEh6R1eDpWR8kARtIZSGJD0jo6QW1fySBGIIkOSavrlL27PwcxAklsSFo9JzFOppBAkl9ta5jTOiGJCslQRiCJCslwRiCJCcmQRiCJCMmwRiCJB8mXoU+YhyQaJM9TSCCBBBJIIIEEEkgggQQSSCCJAsnyzLA9hiQWJCfnSpBAAgkkkATXxFCnPxfU7iB5B0mAXT5Y7Z3t0Y087SDZgCTA7tX6bZ5TGSQBtlwrkgVIgmy+RiMXdiEJsp3b9Rn5nEESaC/O1/P3yMJuBkm4bX94O2rvNiKbWXRIBIkgESSCRJAIEkEiQSJIBIkgESSCRJAIEgkSQSJIBIkgESSCRIJEkAgSQSJIBIkgESQSJIJEkAgSQSJIBIkgkSARJIJEkAgSQSJIBIkEiSARJIJEkAgSQSJIJEgEiSARJIJEkAgSCRJBIkgEiSARJIJEkEiQCBJBIkgEiSARJIJEgkSQCBJBIkgEiSARJBIkgkSQ6P8gGTMDVTeWNA1B1TWTxmlTUFWnGknSaI4bhMoabzaSv+4BHFVoHZzfAAAAAElFTkSuQmCC'
    }
    const invoiceLogo = '#acman_image_logo'
    $(invoiceLogo).attr('src', '');
    $("#acman_block_logo").attr('src', ouput.url)
    $('#fileInput').val(null); 
    this.invoiceCore.removeLogoEvent();
    this.urlSelected.emit(ouput);
  }

}


interface OutputEmit {
  url: string;
}