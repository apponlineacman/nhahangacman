import { AfterViewInit, Component, ElementRef, Inject, OnDestroy, OnInit, QueryList, ViewChild, ViewChildren, ViewEncapsulation } from '@angular/core';
import { HeaderSectionComponent } from '../components/header-section/header-section.component';
import { ButtonModule } from 'primeng/button';
import { AccordionModule } from 'primeng/accordion';
import { DropdownModule } from 'primeng/dropdown';
import { CheckboxModule } from 'primeng/checkbox';
import { invoices, frames, bgs } from '../../../public/fake/invoice.data';
import { SafeHtml } from '@angular/platform-browser';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { Background, Frame } from '../../../public/fake/iinvoice';
import { AsyncPipe, DOCUMENT, NgClass, NgFor, NgIf, NgTemplateOutlet } from '@angular/common';
import { ChangeFrameBgDirective } from '../../../core/directives/invoice/change-frame-bg.directive';
import { LogoDirective } from '../../../core/directives/invoice/logo.directive';
import { UiDirective } from '../../../core/directives/invoice/ui.directive';
import { ContentEditorComponent } from "../components/content-editor/content-editor.component";
import { ToolBarComponent } from "../components/tool-bar/tool-bar.component";
import { Observable } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { Accordion, AccordionContent, AccordionHeader, AccordionPanel, OutputAccordion } from '../components/accordion/accordion';
import { LoadingService } from '../../../core/services/loading.service';
import { IInvoiceEditor } from '../../../core/services/features/invoice/interfaces/invoice-editor.interface';
import { InvoiceEditorService } from '../../../core/services/features/invoice-editor.service';
import { GroupItemStore } from '../../../core/stores/group.store';
import { InvoiceStore } from '../../../core/stores/invoice.store';
import { Invoice } from '../../../core/services/features/invoice/core/invoice-core.service';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { OverlayScrollbarsComponent, OverlayscrollbarsModule } from "overlayscrollbars-ngx";
declare var $: any;

@Component({
  selector: 'app-invoice-edit',
  imports: [
    NgFor,
    HeaderSectionComponent,
    ButtonModule,
    AccordionModule,
    Accordion,
    AccordionHeader,
    AccordionPanel,
    AccordionContent,
    DropdownModule,
    ButtonModule,
    CheckboxModule,
    ToastModule,
    NgClass,
    NgIf,
    NgTemplateOutlet,
    ChangeFrameBgDirective,
    LogoDirective,
    UiDirective,
    ContentEditorComponent,
    ToolBarComponent,
    AsyncPipe,
    AmButtonComponent,
    OverlayscrollbarsModule,
  ],
  templateUrl: './invoice-edit.component.html',
  styleUrl: './invoice-edit.component.css',
  encapsulation: ViewEncapsulation.None,
  standalone:true,
  providers: [AccordionContent, Accordion, AccordionHeader, AccordionPanel

  ],
})
export class InvoiceEditComponent implements OnInit, AfterViewInit, OnDestroy {
  animationAccordion: string = '400ms ease-in';
  currentId: number = 1;
  transformedHtml: SafeHtml = '';
  currentActive: string = "-1";
  currentActiveBg: string = "-1";
  logoUrl: string = "";
  urlFrame: any = '';
  urlBg: any = '';
  selectedAccordion: OutputAccordion = { id: '', isActive: false, idBg: '', idContent: '-1' };

  @ViewChild('colorInput', { static: false }) colorInput!: ElementRef;

  options = {
    autoHide: 'leave',
    autoHideDelay: 500,
    theme: 'os-theme-light'
  };


  groupItems$!: Observable<any>;
  idList: any = {};

  frameList: Array<Frame> = frames;
  itemSeller: any = []
  itemBuyer: any = []
  itemHeader: any = []
  itemGoods: any = []
  itemSign: any = []
  itemFooter: any = []
  bgList: Array<Background> = bgs;
  private initialized = false;
  invoiceDetail!: any
  @ViewChildren(Accordion) allAccordions!: QueryList<Accordion>;


  // editor accordion
  uiOptionsMap = new Map<number, any>(); // Lưu trạng thái riêng cho từng phần tử
  selectedAccordionContent1: OutputAccordion = { id: '', isActive: false, idBg: '', idContent: '-1' };

  constructor(
    private message: MessageService,
    @Inject(InvoiceEditorService) private invoiceApp: IInvoiceEditor,
    private groupItemStore: GroupItemStore,
    private invoiceStore: InvoiceStore,
    private route: ActivatedRoute,
    @Inject(LoadingService) private loadingService: LoadingService
  ) {
    this.groupItems$ = this.groupItemStore.groupItems$;
    this.groupItems$.subscribe(data => {
      this.itemSeller = data.itemSeller;
      this.itemBuyer = data.itemBuyer;
      this.itemHeader = data.itemHeader;
      this.itemGoods = data.itemGoods;
      this.itemSign = data.itemSignature;
      this.itemFooter = data.itemFooter;
    });
  }

  ngOnDestroy(): void {
    this.invoiceApp.destroy();
    this.invoiceStore.setInfoInvoice(null)
  }


  ngAfterViewInit(): void {
    this.invoiceApp.changeColorFrame();
    this.invoiceApp.changeColorBg();
    this.invoiceApp.changeColorText();
    this.groupItems$.subscribe(data => {
      this.currentActive = data.idFrame;
      this.currentActiveBg = data.idBg;
    });

  }

  async ngOnInit() {
    
    this.invoiceStore.getDetailInvoice(this.route.snapshot.params["id"]);

    this.invoiceStore.getInfoInvoice$.subscribe(async data => {
      if (!data) return;
      this.invoiceDetail = data;
      
      await this.getDataDetail();
    });
  }

  async getDataDetail() {
    if (!this.initialized) {
      this.loadingService.show();
      await this.invoiceApp.load(this.invoiceDetail);
      this.initialized = true;
      this.loadingService.hide();
    }
  }

  handleChangeFrame(event: any) {
    this.currentActive = event.id;
    this.urlFrame = event.url
  }

  async handlePrint() {

    this.loadingService.show();
    this.closeAllAccordion();
    await this.invoiceApp.print(this.route.snapshot.params["id"]);
    this.loadingService.hide();
  }

  handleChangeBg(event: any) {
    this.currentActiveBg = event.id;
    this.urlBg = event.url
  }

  handleUploadLogo(event: any) {
    this.logoUrl = event.url;
  }

  handleClick() {
    // this.notificationService.showToast('Success', 'File uploaded successfully!', 'success');
    // console.log('vao day roi');
    // this.toastEventService.showToast('Success', 'Operation successful!', 'success');
    // this.message.add({data: "12", detail: 'k33',life: 3000})
    this.message.add({
      severity: 'Success',
      summary: 'dd',
      detail: 'sdkdskd',
      life: 3000
    });
  }

  async handleSaveFile() {
    this.closeAllAccordion();
    await this.invoiceApp.saveFile();
  }

  handleAddLabel(): void {
    this.invoiceApp.addLabel();
  }

  handleDeleteLabel(dataId: string): void {
    this.invoiceApp.deleteLabel(dataId);
  }

  handleClose(): void {
  }

  findById(id: number): Invoice {
    let result!: any;
    invoices.forEach(item => {
      if (item.id == id) {
        result = item;
      }
    })
    return result;
  }

  selectedAccordionMain(event: any) {
    this.selectedAccordion = { ...event, idBg: this.currentActiveBg };
  }

  selectedAccordionContent(event: any, id: any, idx?: any) {

    this.selectedAccordionContent1 = { ...event, idBg: '-1', idContent: id };

    let itemSelected = this.selectedAccordionContent1.idHeaderSelected

    this.groupItemStore.addSelectedHeader(itemSelected);

    this.invoiceApp.processEventEditorContent(this.selectedAccordionContent1)
  }

  closeAllAccordion() {
    const selectedAccordionContent1: OutputAccordion = { id: '', isActive: false, idBg: '', idContent: '-1' };

    this.allAccordions.forEach(accordion => {
      this.invoiceApp.activeSection(selectedAccordionContent1);
      this.invoiceApp.processEventEditorTitle(selectedAccordionContent1);
      accordion.closeAllPanelActiveCtrl();      // Đóng các panel bên trong
      accordion.setValueToUndefined();          // Reset active value nếu có
    });
  }
}
