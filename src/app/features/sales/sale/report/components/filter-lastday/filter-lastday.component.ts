import { AsyncPipe, NgIf, NgStyle } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { DatePickerModule } from 'primeng/datepicker';
import { DrawerModule } from 'primeng/drawer';
import { RadioButtonModule } from 'primeng/radiobutton';
import { MultiSelectModule } from 'primeng/multiselect';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ClientSession, CreateClientIdRequest, PaginationSearchDataReportRequest, ReportDocument, SearchDataReportRequest } from 'app/core/models/request/sale/report/create-clientId-request';
import { formatDateYYYYmmDD } from '@shared/utils/utils';
import { ReportStore } from 'app/core/stores/report.store';
import { Observable } from 'rxjs';
import { ReportAllRequest } from 'app/core/models/request/sale/report/report-request-all';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { UserStore } from 'app/core/stores/user.store';
import { SearchUserRequest } from 'app/core/models/request/user/user-search-request';
import { SearchCategoryRequest } from 'app/core/models/request/sale/category/search-category-request';
import { CategoryStore } from 'app/core/stores/category.store';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { EditorPdfComponent } from '../preview-pdf/editor-pdf/editor-pdf.component';
import { SelectModule } from 'primeng/select';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AmButtonComponent } from '@hello_nam/ui-sdk';

@UntilDestroy()
@Component({
  selector: 'app-filter-lastday',
  imports: [AmButtonComponent, NgStyle, AsyncPipe, NgIf, SelectModule, EditorPdfComponent, ProgressSpinnerModule, FormsModule, DrawerModule, ReactiveFormsModule, DatePickerModule, RadioButtonModule, MultiSelectModule],
  templateUrl: './filter-lastday.component.html',
  styleUrl: './filter-lastday.component.css'
})
export class FilterLastdayComponent {
  private destroy = inject(DestroyRef)
  isVisible: boolean = false;
  dataReportVm$: Observable<any>;
  dataUserVm$: Observable<any>;
  dataCategoryVm$: Observable<any>;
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
    { id: 2, name: 'Hàng hóa', value: 'HH' },
  ];

  defaultCareAbout = this.careAbouts[0];
  options = [
    { id: 1, name: 'Nam', value: '2' },
    { id: 3, name: 'Lê Hùng Cường', value: '1_02' },
  ]

  methodPayments = [
    { id: 0, name: 'Tất cả', value: 'ALL' },
    { id: 1, name: 'Tiền mặt', value: 'TM' },
    { id: 2, name: 'Chuyển khoản', value: 'CK' },
  ]

  defaultPayments = this.methodPayments[0];
  version: any;
  scale = 1;
  width = 932;
  height = 1459;
  pageSize = 10;

  originalWidth = 717;
  originalHeight = 1123;

  careAbout: any = 'BH';
  paymentMethod: any = 'ALL';
  startDate: any;
  endDate: any;
  employeeIds: any = [];
  dates: any = [];
  previousPage: number = 0;
  reportTypes = [
    // { id: 1, name: 'Cuối ngày', value: 'CUOINGAY' },
    // { id: 2, name: 'Bán hàng', value: 'BH' },
    // { id: 3, name: 'Hàng hóa', value: 'HANGHOA' },
    // { id: 4, name: 'Khách hàng', value: 'KHACHHANG' },
    { id: 1, name: 'Báo cáo theo doanh thu', value: 'DTBH' },
    { id: 2, name: 'Báo cáo giao ca', value: 'GIAOCA' }
  ]
  defaultFilterGroup = this.reportTypes[0].value;
  reportType: any = this.defaultFilterGroup;

  constructor(
    private reportStore: ReportStore,
    private userStore: UserStore,
    private categoryStore: CategoryStore,
    private keyGaimStore: KeygaimStore
  ) {
    this.dataReportVm$ = this.reportStore.dataReportVm$;
    this.dataUserVm$ = this.userStore.dataUserVm$;
    this.dataCategoryVm$ = this.categoryStore.dataCategoryVm$;
    // this.getSelectedReportType();
    this.searchReport(1);
  }

  ngOnInit(): void {
    this.keyGaimStore.getConfigPhienBan("PHIENBAN");
    this.setRangeDate();
    this.searchReport(1);
    this.getUserList();
    // this.keyGaimStore.phienban$.subscribe(item => {
    //   this.version = item;
    //   if (this.version != '') {
    //     this.searchCategoryList();
    //   }
    // });
  }

  searchReport(pageNumber?: any) {
    //đây là nơi chuẩn bị request nhé
    if (pageNumber != "" || pageNumber != null || pageNumber != undefined) {
      this.pageNumber = parseInt(pageNumber);
    }
    var req: ReportAllRequest = this.getRequest();
    //goi chuỗi api
    this.reportStore.getHtmlPage(req);
    //rồi thành công thì lấy html hiẻn thị lên giao diện thoi
    this.reportStore.getHtml$.pipe(untilDestroyed(this)).subscribe(item => {
      this.html = item;
      this.appendHtmlToIframe(this.html);
      this.setDefaultScale();
    });
  }

  zoomIn() {
    // tăng scale
    //luu lai scale
    //roi gán style width height thoe ty le nao do cho kho chua div html noi dung
    //roi ta thuc hien transform scale cho div do nha

    //công thức tính width và height:
    //lấy width original and height origin nal * scale là ra width and height nha con
    const frameDoc = this.getFrame();
    const iframe: any = document.getElementById('frameDoc');
    const element = frameDoc.querySelector('.sheet') as HTMLElement;

    this.scale += 0.3;

    if (this.scale > 5) {
      return;
    }

    if (element) {
      element.style.transform = `scale(${this.scale})`;
      this.width = this.originalWidth * this.scale;
      this.height = this.originalHeight * this.scale;
      iframe.style.height = this.height + 'px';
    }
  }

  setDefaultScale() {
    const frameDoc = this.getFrame();
    const iframe: any = document.getElementById('frameDoc');

    if (frameDoc == null) {
      return;
    }

    const element = frameDoc.querySelector('.sheet') as HTMLElement;


    if (element) {
      element.style.transform = `scale(${this.scale})`;
      this.width = this.originalWidth * this.scale;
      this.height = this.originalHeight * this.scale;
      iframe.style.height = this.height + 'px';
    }
  }

  onLoad() {
    this.pageNumber = 1;
    this.searchReport(1);
  }

  zoomOut() {
    const frameDoc = this.getFrame();
    const element = frameDoc.querySelector('.sheet') as HTMLElement;
    const iframe: any = document.getElementById('frameDoc');
    if (this.scale > 0.2 && this.scale != 1) {
      this.scale -= 0.3;
      if (element) {
        element.style.transform = `scale(${this.scale})`;
        this.width = this.originalWidth * this.scale;
        this.height = this.originalHeight * this.scale;
        iframe.style.height = this.height + 'px';
      }
      // this.width /= 1.1;
      // this.height /= 1.1;
    }
  }

  resetZoom() {
    this.scale = 1;
    this.width = 860.4;;
    this.height = 1347;
  }

  getFrame() {
    const iframe: any = document.getElementById('frameDoc');
    if (iframe) {
      const iframeDoc = iframe.contentDocument || iframe!.contentWindow.document;
      return iframeDoc;
    } else {
      return null;
    }
  }

  showDrawer() {
    this.isVisible = !this.isVisible;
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
      // StartDate: '2025/11/01',
      // EndDate: '2025/11/30',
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
      Report: "DOANH_THU",
      ParameterValues: {
        Pagination: JSON.stringify(pagination),
        Filter: JSON.stringify(countReport),
        Time: "",
        ViewType: "ByDoanhThu",
        IsFormatTz: false
      }
    }

    const instanceRequest: ClientSession = {
      Report: "DOANH_THU",
      ParameterValues: {
        Pagination: JSON.stringify(pagination),
        Filter: JSON.stringify(countReport),
        Time: "",
        ViewType: "ByDoanhThu",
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

  downloadPdf(baseDocumentId: any) {
    this.reportStore.setFieldStore({ key: 'isDownload', data: true });

    this.printPdf(baseDocumentId);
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

  appendHtmlToIframe(htmlContent: string): void {
    const iframe = document.getElementById('frameDoc') as HTMLIFrameElement | null;

    // Check if iframe exists
    if (!iframe) {
      // console.error('Iframe with ID "frameDoc" not found');
      return;
    }

    try {
      // Ensure iframe has a valid document
      const doc = iframe.contentDocument || iframe.contentWindow?.document;

      if (!doc) {
        // console.error('Unable to access iframe document');
        return;
      }

      // Write content directly without relying on onload
      doc.open();
      doc.write(htmlContent);
      doc.close();
      setTimeout(() => {
        const elements = doc.querySelectorAll('[data-reporting-action]');
        elements.forEach((el) => {
          // Nếu đã attach listener thì bỏ qua
          if (el.hasAttribute('data-listener-attached')) return;

          el.addEventListener('click', (event) => {
            const target = event.currentTarget as HTMLElement;
            const action = target.getAttribute('data-reporting-action');

            if (target.tagName === "IMG") {
              this.openDocument(action);
            }
          });

          // Đánh dấu đã gắn listener
          el.setAttribute('data-listener-attached', 'true');
        });
      }, 0);

      // Set src to about:blank only if needed
      if (!iframe.src || iframe.src === 'about:blank') {
        iframe.src = 'about:blank';
      }
    } catch (error) {
      console.error('Error appending HTML to iframe:', error);
    }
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

    } else if (data == 'user') {
      this.employeeIds = [];
      // $event.value.map((item: any) => {
      //   this.employeeIds.push(item);
      // });
      this.employeeIds = $event.value;
      this.searchReport(1);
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
    if (event[0] != null && event[1] != null) {
      this.dates = event?.map(d => formatDateYYYYmmDD(d)) || [];
      this.searchReport(1);
    }

  }
  click() {
    window.open('https://www.youtube.com/@ACMANNgheketoanchuyennghiep', '_blank');
  }
  setRangeDate() {
    const start = new Date();
    const end = new Date();
    this.rangeDates = [start, end];
    this.dates = this.rangeDates.map((d: any) => formatDateYYYYmmDD(d)) || [];

  }

  onKeyDown(event: KeyboardEvent) {
    // Chặn gõ dấu âm
    if (event.key === '-' || event.key === 'Subtract') {
      event.preventDefault();
      return;
    }
    const input = event.target as HTMLInputElement;

    // Nếu ấn Enter thì call API
    if (event.key === 'Enter') {
      var totalPages = 0;
      let newValue = Number(input.value);

      if (isNaN(newValue) || newValue < 1) {
        newValue = 1;
      }

      //check to review if the number is more than total pages back to 1 and not run the api
      this.reportStore.getTotalPages$.pipe(takeUntilDestroyed(this.destroy)).subscribe(item => {
        totalPages = Math.ceil(item / this.pageSize);

        if (newValue <= totalPages && event.key === 'Enter' && newValue != this.pageNumber) {
          this.pageNumber = newValue;
          this.searchReport();
        } else {
          const input = document.getElementById("input_page") as HTMLInputElement;
          if (totalPages != newValue) {
            input.value = "1";
          } else {
            // this.pageNumber = 1;

          }
        }
        return;
      })
    }
  }

  changePage(type: string, totalPages?: any) {
    const input = document.getElementById("input_page") as HTMLInputElement;

    if (type == "first") {
      //get the current value and set the new value if not equal first
      //call api
      if (this.pageNumber != "1") {
        input.value = "1";
        this.pageNumber = "1";
        this.searchReport();
      }
    } else if (type == "prev") {
      //get current value then substract one 
      const inputValue = this.pageNumber >= 1 ? parseInt(this.pageNumber) - 1 : this.pageNumber;
      this.pageNumber = inputValue;
      input.value = this.pageNumber;
      this.searchReport();
    } else if (type == "next") {

      const inputValue = this.pageNumber < totalPages ? parseInt(this.pageNumber) + 1 : this.pageNumber;
      this.pageNumber = inputValue;
      input.value = this.pageNumber;

      this.searchReport();
    } else if (type == "last") {
      const inputValue = totalPages;
      this.pageNumber = inputValue;
      this.searchReport();
      input.value = this.pageNumber;
    }
  }

  enforceMin(event: Event) {
    const input = event.target as HTMLInputElement;
    let newValue = Number(input.value);

    if (isNaN(newValue) || newValue < 1) {
      newValue = 1;
    }


    this.pageNumber = newValue;
  }



  getUserList() {
    const userReq: SearchUserRequest = {
      Keyword: "",
      PageNumber: 1,
      PageSize: 100,
      Status: "",
      SortBy: "",
      SortDir: "",
      Type: "",
    }

    this.userStore.getUserList(userReq);
  }

  searchCategoryList() {

    const req: SearchCategoryRequest = {
      PageNumber: 1,
      PageSize: 3000,
      Keyword: "",
      SortBy: "",
      SortDir: "",
      Status: "",
      Type: this.version ?? ""
    }
    this.categoryStore.getCategoryList(req);
  }

  changeReportType($event: any) {
    if (this.reportType != $event) {
      this.reportStore.setFieldStore({ key: 'reportType', data: $event });
    }
    this.reportType = $event;
  }

}
