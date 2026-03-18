import { AfterViewInit, Component, forwardRef, Inject, Input, OnInit, QueryList, ViewChildren } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { AccordionContent, AccordionHeader, AccordionPanel, OutputAccordion } from '../accordion/accordion';
import { UiDirective } from '../../../../core/directives/invoice/ui.directive';
import { EditorDirective } from '../../../../core/directives/invoice/editor.directive';
import { idHidden, idVisible } from '../../../../core/services/features/invoice/const/data';
import { InvoiceEditorService } from '../../../../core/services/features/invoice-editor.service';
import { IInvoiceEditor } from '../../../../core/services/features/invoice/interfaces/invoice-editor.interface';
import { GroupItemStore } from '../../../../core/stores/group.store';
import { InputTextModule } from 'primeng/inputtext';
declare var $: any; // Declare jQuery globally

@Component({
  selector: 'app-content-editor',
  standalone: true,
  imports: [
    NgFor,
    UiDirective,
    InputTextModule,
    NgIf,
    EditorDirective,
    AccordionHeader,
    AccordionPanel,
    AccordionContent,
  ],
  templateUrl: './content-editor.component.html',
  styleUrl: './content-editor.component.css'
})
export class ContentEditorComponent implements AfterViewInit, OnInit {
  animationAccordion: string = '300ms cubic-bezier(0.68, -0.55, 0.27, 1.55)';
  selectedAccordionContent1: OutputAccordion = { id: '', isActive: false, idBg: '', idContent: '-1' };
  @Input() data: any;
  @Input() panelId!: string;
  @Input() dataTargetTitle!: string;
  @Input() isMove: boolean = false;
  uiOptionsMap = new Map<number, any>();
  idHidden = idHidden;
  idVisible = idVisible;
  @ViewChildren(forwardRef(() => AccordionPanel))
  panels!: QueryList<AccordionPanel>;

  constructor(
    @Inject(InvoiceEditorService) private invoiceApp: IInvoiceEditor,
    private groupItemStore: GroupItemStore,
  ) {
  }


  ngAfterViewInit(): void {
  }

  ngOnInit(): void {

  }
  handleDeleteLabel(dataId: string): void {
    this.invoiceApp.deleteLabel(dataId);
  }


  selectedAccordionContent(event: any, id: any, idx?: any) {

    this.selectedAccordionContent1 = { ...event, idBg: '-1', idContent: id };

    let itemSelected = this.selectedAccordionContent1.idHeaderSelected

    this.groupItemStore.addSelectedHeader(itemSelected);

    this.invoiceApp.processEventEditorContent(this.selectedAccordionContent1)
  }

  isHidden(id: any) {
    return this.idVisible.includes(id);
  }

  isGroupedKeyPresent(subGroup: any): boolean {
    return typeof subGroup === 'object' && subGroup !== null &&
      Object.keys(subGroup).some(key => key.startsWith('grouped_'));
  }

  objectValues(obj: object): any {
    return Object.values(obj);
  }

  getFirstGrouped(obj: object) {
    return Object.values(obj)[0]?.[0]?.grouped;
  }

  existingGroup(groupName: string): boolean {
    let existingLayout = $(`div[data-id="${groupName}"]`);
    return existingLayout.length > 0;
  }

  generateDataIds(value: any): string {
    const ids = value.map((element: any, index: number) => {
      return index === value.length - 1
        ? `${element.elementId}`
        : `${element.elementId}-`;
    });
    return ids.join('');
  }

  isArray(object: any): boolean {
    return Array.isArray(object);
  }

  trackByFn(index: number, item: any): string {
    return item.elementId;
  }

}
