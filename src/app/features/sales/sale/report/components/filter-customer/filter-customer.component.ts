import { Component, DestroyRef, inject, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { formatDateYYYYmmDD } from '@shared/utils/utils';
import { ClientSession, CreateClientIdRequest, PaginationSearchDataReportRequest, ReportDocument, SearchDataReportRequest } from 'app/core/models/request/sale/report/create-clientId-request';
import { ReportAllRequest } from 'app/core/models/request/sale/report/report-request-all';
import { ReportStore } from 'app/core/stores/report.store';
import { DatePickerModule } from 'primeng/datepicker';
import { DrawerModule } from 'primeng/drawer';
import { MultiSelectModule } from 'primeng/multiselect';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { RadioButtonModule } from 'primeng/radiobutton';
import { Observable } from 'rxjs';
import { EditorPdfComponent } from '../preview-pdf/editor-pdf/editor-pdf.component';

@Component({
  selector: 'app-filter-customer',
  imports: [EditorPdfComponent, ProgressSpinnerModule, AmInputComponent,  FormsModule, DrawerModule, ReactiveFormsModule, DatePickerModule, RadioButtonModule, MultiSelectModule],
  templateUrl: './filter-customer.component.html',
  styleUrl: './filter-customer.component.css'
})
export class FilterCustomerComponent {
  @ViewChild("editorPdf") editorPdf!: EditorPdfComponent;
  private destroy = inject(DestroyRef)
  isVisible: boolean = false;
  dataReportVm$: Observable<any>;
  selectedTypeShow: any = '';
  selectedCareAbout: any = '';
  html: any = "";
  searchText: any;
  pageNumber: any = 1;
  selectedType: 'single' | 'range' = 'single';

  singleDate: Date | null = null;
  rangeDates: [string, string] | null = null;

  typeShows: any = [
    { id: 1, name: 'Biểu đồ', value: 1 },
    { id: 2, name: 'Báo cáo', value: 2 },
  ];

  defaultTypeShows = this.typeShows[0];
  careAbouts: any = [
    { id: 1, name: 'Bán hàng', value: 'BH' },
    // { id: 2, name: 'Công nợ', value: 'CN' },
  ];

  defaultCareAbout = this.careAbouts[0];
  scale = 1;
  pageSize = 10;

  careAbout: any = 'BH';
  paymentMethod: any = 'ALL';
  startDate: any;
  endDate: any;
  employeeIds: any = [];
  dates: any = [];
  previousPage: number = 0;

  constructor(
    private reportStore: ReportStore
  ) {
    this.dataReportVm$ = this.reportStore.dataReportVm$;

  }

  ngOnInit(): void {
  }

  searchReport(pageNumber: any) {

    //đây là nơi chuẩn bị request nhé
    if (pageNumber != "" || pageNumber != null || pageNumber != undefined) {
      this.pageNumber = parseInt(pageNumber);
    }
    var req: ReportAllRequest = this.getRequest();
    //goi chuỗi api
    this.reportStore.getHtmlPage(req);
    //rồi thành công thì lấy html hiẻn thị lên giao diện thoi
    this.reportStore.getHtml$.pipe(takeUntilDestroyed(this.destroy)).subscribe(item => {
      this.html = item;
      if (this.editorPdf) {
        this.editorPdf.appendHtmlToIframe(this.html);
        this.editorPdf.setDefaultScale();
      }
    })
  }

  getRequest(actionId: string = "", baseDocumentId: string = "") {
    if (this.dates.length > 0) {
      this.startDate = this.dates[0];
      this.endDate = this.dates[0].length > 1 ? this.dates[1] : this.dates[0];
    }

    const today = new Date();

    var clientIdRequest: CreateClientIdRequest = {
      timeStamp: Math.floor(Date.now() / 1000)
    }

    const countReport: SearchDataReportRequest = {
      StartDate: this.startDate ?? formatDateYYYYmmDD(today),
      EndDate: this.endDate ?? formatDateYYYYmmDD(new Date(today.setDate(today.getDate() + 1))),
      EmployeeIds: this.employeeIds,
      CustomerKey: this.searchText,
      MethodPay: this.paymentMethod,
      CareAbout: this.careAbout,
      Keyword: "",
      PageNumber: 1,
      PageSize: this.pageSize,
      SortBy: "",
      SortDir: "",
      Status: ""
    };

    const pagination: PaginationSearchDataReportRequest = {
      Keyword: "",
      PageNumber: parseInt(this.pageNumber),
      PageSize: this.pageSize,
      SortBy: "",
      SortDir: "",
      Status: ""
    }

    const parameterRequest: ClientSession = {
      Report: "Customer.CustomerSale",
      ParameterValues: {
        Pagination: JSON.stringify(pagination),
        Filter: JSON.stringify(countReport),
        Time: "",
        ViewType: "Sale",
        IsFormatTz: false
      }
    }

    const instanceRequest: ClientSession = {
      Report: "Customer.CustomerSale",
      ParameterValues: {
        Pagination: JSON.stringify(pagination),
        Filter: JSON.stringify(countReport),
        Time: "",
        ViewType: "Sale",
        IsFormatTz: false
      }
    }

    const documentRequest: ReportDocument = {
      Format: 'HTML5Interactive',
      ActionId: actionId,
      BaseDocumentId: baseDocumentId,
      DeviceInfo: {
        ContentOnly: true,
        UseSVG: true,
        BasePath: "https://acman.vn/"
      },
      UseCache: true
    }
    var req: ReportAllRequest = {
      clientIdRequest: clientIdRequest,
      countReport: countReport,
      documentRequest: documentRequest,
      instanceRequest: instanceRequest,
      parameterRequest: parameterRequest,
      page: 1
    }

    return req;
  }



  openDocument(actionId: any) {
    //hàm này xử lý gọi api chỉ để mở data thôi
    //thứ nhất là tạo request
    //thứ hai chỉ gọi api từ get instance thôi á nha
    var baseDocumentId = '';
    this.reportStore.getBaseDocumentId$.subscribe(item => {
      baseDocumentId = item;
    })
    var req = this.getRequest(actionId, baseDocumentId);
    this.reportStore.getHtmlPageOpenDocument({ ...req });
  }


  onChange($event: any, data: any) {
    if (data == 'care') {
      this.careAbout = $event.value;
    } else if (data == 'staff') {
      this.employeeIds = [];
      $event.value.map((item: any) => {
        this.employeeIds.push(item.value);
      })
    } else if (data == 'payment') {
      this.paymentMethod = $event.value;
    }
  }

  changeTextSearch($event: any) {
    this.searchText = $event;
  }

  doFilter() {
    this.searchReport(1);
  }

  getDateRange(event: Date[]) {
    this.dates = event?.map(d => formatDateYYYYmmDD(d)) || [];
  }

  printPdf(baseDocumentId: any) {
    //tạo request phù hợp 
    
    const documentRequest: ReportDocument = {
      Format: 'Pdf',
      BaseDocumentId: baseDocumentId,
      DeviceInfo: {
        ImmediatePrint: true,
        BasePath: "https://acman.vn/"
      },
      UseCache: true
    }

    //rồi call api riêng cho việc in pdf á
    this.reportStore.printPdf(documentRequest);
  }

}
