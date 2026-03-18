import { Directive, HostListener, Inject } from '@angular/core';
import { IInvoiceEditor } from '../../services/features/invoice/interfaces/invoice-editor.interface';
import { InvoiceEditorService } from '../../services/features/invoice-editor.service';

declare var $: any;

@Directive({
  selector: '[appEditor]'
})
export class EditorDirective {

  constructor(@Inject(InvoiceEditorService) private invoiceApp:IInvoiceEditor) {
  }

  @HostListener('input', ['$event'])
  onInputChange(event: Event) {
    const target = event.target as HTMLInputElement;

    if (target.type !== 'checkbox') {
      this.invoiceApp.changLabel(event);
    }
  }


  @HostListener('change', ['$event'])
  onCheckboxChange(event: Event) {
    const target = event.target as HTMLInputElement;

    if (target.type === 'checkbox') {
      this.invoiceApp.toggleHidden(null,true, event);
    }
  }
}
