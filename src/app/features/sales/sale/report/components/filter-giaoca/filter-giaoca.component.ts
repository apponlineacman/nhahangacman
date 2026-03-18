import { Component, DestroyRef, inject, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { AmInputComponent } from '@hello_nam/ui-sdk';
import { formatDateYYYYmmDD } from '@shared/utils/utils';
import { ClientSession, CreateClientIdRequest, PaginationSearchDataReportRequest, ReportDocument, SearchDataReportRequest } from 'app/core/models/request/sale/report/create-clientId-request';
import { ReportAllRequest } from 'app/core/models/request/sale/report/report-request-all';
import { ReportStore } from 'app/core/stores/report.store';
import { DatePickerModule } from 'primeng/datepicker';
import { Observable } from 'rxjs';
import { EditorPdfComponent } from '../preview-pdf/editor-pdf/editor-pdf.component';
import { SelectModule } from 'primeng/select';
import { untilDestroyed } from '@ngneat/until-destroy';
import { AsyncPipe, NgIf, NgStyle } from '@angular/common';
import { MultiSelectModule } from 'primeng/multiselect';
import { UserStore } from 'app/core/stores/user.store';

@Component({
  selector: 'app-filter-giaoca',
  imports: [AmButtonComponent, AsyncPipe, NgIf, DatePickerModule, SelectModule, FormsModule, ReactiveFormsModule, EditorPdfComponent, NgStyle, MultiSelectModule],
  templateUrl: './filter-giaoca.component.html',
  styleUrl: './filter-giaoca.component.css'
})
export class FilterGiaocaComponent {
  @ViewChild("editorPdf") editorPdf!: EditorPdfComponent;
  private destroy = inject(DestroyRef)
  dataUserVm$: Observable<any>;
  isVisible: boolean = false;
  dataReportVm$: Observable<any>;
  selectedTypeShow: any = '';
  selectedCareAbout: any = '';
  html: any = "";
  searchText: any;
  pageNumber: any = 1;
  selectedType: 'single' | 'range' = 'single';

  singleDate: Date | null = null;
  rangeDates: any;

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

  reportTypes = [
    // { id: 1, name: 'Cuối ngày', value: 'CUOINGAY' },
    // { id: 2, name: 'Bán hàng', value: 'BH' },
    // { id: 3, name: 'Hàng hóa', value: 'HANGHOA' },
    // { id: 4, name: 'Khách hàng', value: 'KHACHHANG' },
    { id: 1, name: 'Báo cáo theo doanh thu', value: 'DTBH' },
    { id: 2, name: 'Báo cáo giao ca', value: 'GIAOCA' }
  ]
  defaultFilterGroup = this.reportTypes[1].value;
  reportType: any = this.defaultFilterGroup;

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
    private reportStore: ReportStore,
    private userStore: UserStore
  ) {
    this.dataReportVm$ = this.reportStore.dataReportVm$;
    // this.getSelectedReportType();
    this.dataUserVm$ = this.userStore.dataUserVm$;

  }

  ngOnInit(): void {
    this.setRangeDate();
  }

  setRangeDate() {
    const start = new Date();
    const end = new Date();
    this.rangeDates = [start, end];
    this.dates = this.rangeDates.map((d: any) => formatDateYYYYmmDD(d)) || [];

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
      Status: "",
      ProductCode: this.searchText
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
      Report: "GIAO_CA",
      ParameterValues: {
        Pagination: JSON.stringify(pagination),
        Filter: JSON.stringify(countReport),
        Time: "",
        ViewType: "ByGiaoCa",
        IsFormatTz: false
      }
    }

    const instanceRequest: ClientSession = {
      // Report: "Product.BigProductBySaleByCat",
      Report: "GIAO_CA",
      ParameterValues: {
        Pagination: JSON.stringify(pagination),
        Filter: JSON.stringify(countReport),
        Time: "",
        // ViewType: "Product",
        ViewType: "ByGiaoCa",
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

  click() {
    window.open('https://www.youtube.com/@ACMANNgheketoanchuyennghiep', '_blank');
  }
  
  onChange($event: any, data: any) {
    if (data == 'care') {
      this.careAbout = $event.value;
    } else if (data == 'user') {
      this.employeeIds = [];
      this.employeeIds = [$event.value];
      this.searchReport(1)
    } else if (data == 'payment') {
      this.paymentMethod = $event.value;
    }
  }
  downloadPdf(baseDocumentId: any) {
    this.reportStore.setFieldStore({ key: 'isDownload', data: true });

    this.printPdf(baseDocumentId);
  }
  changeTextSearch($event: any) {
    this.searchText = $event;
  }

  doFilter() {
    this.searchReport(1);
  }

  getDateRange(event: Date[]) {
    if (event[0] != null && event[1] != null) {
      this.dates = event?.map(d => formatDateYYYYmmDD(d)) || [];
      this.searchReport(1);
    }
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

  changeReportType($event: any) {
    if (this.reportType != $event) {
      this.reportStore.setFieldStore({ key: 'reportType', data: $event });
    }
    this.reportType = $event;
  }
}
