import { Directive, Inject, Input, SimpleChanges } from '@angular/core';
import { OutputAccordion } from '../../../features/invoice/components/accordion/accordion';
import { IInvoiceEditor } from '../../services/features/invoice/interfaces/invoice-editor.interface';
import { InvoiceEditorService } from '../../services/features/invoice-editor.service';
import { selectedTitle } from '../../services/features/invoice/const/data';

@Directive({
  selector: '[appUi]',
})
export class UiDirective {
  @Input() uiOptions: OutputAccordion = { id: '', isActive: false, idBg: '-1', idContent: '-1' };
  @Input() optionSection: string = '';

  constructor(
    @Inject(InvoiceEditorService) private invoiceApp: IInvoiceEditor) { }

  ngOnChanges(changes: SimpleChanges): void {
    this.processChanges();
  }
  private processChanges(): void {

    if (selectedTitle.includes(this.uiOptions!.id!)) {
      this.invoiceApp.processEventEditorTitle(this.uiOptions);
    } else {
      switch (this.optionSection) {
        case 'main':
          this.invoiceApp.activeSection(this.uiOptions);
          break;
        case 'title-editor':
          // Xử lý title-editor nếu cần
          break;
        case 'content-editor':
          // Xử lý content-editor nếu cần
          break;
      }
    }
  }


}
