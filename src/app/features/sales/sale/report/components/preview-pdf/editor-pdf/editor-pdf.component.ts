import { AsyncPipe, NgClass, NgIf, NgStyle } from '@angular/common';
import { Component, DestroyRef, EventEmitter, inject, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReportStore } from 'app/core/stores/report.store';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-editor-pdf',
  imports: [NgIf, ProgressSpinnerModule, AsyncPipe, NgClass, NgStyle],
  templateUrl: './editor-pdf.component.html',
  styleUrl: './editor-pdf.component.css'
})
export class EditorPdfComponent {

  @Output() fnSearch: EventEmitter<string> = new EventEmitter<string>();
  @Output() fnPrint: EventEmitter<never> = new EventEmitter<never>();
  @Output() fnDownloadPdf: EventEmitter<never> = new EventEmitter<never>();
  @Output() fnOpenDocument: EventEmitter<never> = new EventEmitter<never>();

  private destroy = inject(DestroyRef)
  isVisible: boolean = false;
  dataReportVm$: Observable<any>;

  html: any = "";
  searchText: any;
  pageNumber: any = 1;
  selectedType: 'single' | 'range' = 'single';

  singleDate: Date | null = null;
  rangeDates: [string, string] | null = null;



  scale = 1;
  width = 793;
  // width = 718;
  height = 1459;
  pageSize = 10;

  originalWidth = 718;
  originalHeight = 1123;


  previousPage: number = 0;

  constructor(
    private reportStore: ReportStore
  ) {
    this.dataReportVm$ = this.reportStore.dataReportVm$;

  }

  ngOnInit(): void {
    this.fnSearch.emit("1");

  }

  zoomIn() {
    const iframe = document.getElementById('frameDoc') as HTMLIFrameElement;
    const frameDoc = this.getFrame();
    const element = document.querySelector('.wrapp-iframe') as HTMLElement;

    // tăng scale
    this.scale += 0.1;
    if (this.scale > 1.4) this.scale = 1.4;

    if (element && iframe) {
      // scale element
      element.style.transform = `scale(${this.scale})`;
      element.style.transformOrigin = 'top';
      // // tính width và height
      // this.width = this.originalWidth * this.scale;
      // this.height = this.originalHeight * this.scale;

      // // gán cho iframe
      // iframe.style.width = this.width + 'px';
      // iframe.style.height = this.height + 'px';
    }
  }

  // zoomIn() {
  //   console.log('vao dya');

  //   // tăng scale
  //   //luu lai scale
  //   //roi gán style width height thoe ty le nao do cho kho chua div html noi dung
  //   //roi ta thuc hien transform scale cho div do nha

  //   //công thức tính width và height:
  //   //lấy width original and height origin nal * scale là ra width and height nha con
  //   const frameDoc = this.getFrame();
  //   const iframe: any = document.getElementById('frameDoc');
  //   const element = frameDoc.querySelector('.page') as HTMLElement;

  //   this.scale += 0.3;

  //   if (this.scale > 5) {
  //     return;
  //   }

  //   if (element) {
  //     element.style.transform = `scale(${this.scale})`;
  //     this.width = this.originalWidth * this.scale;
  //     this.height = this.originalHeight * this.scale;
  //     iframe.style.height = this.height + 'px';
  //   }
  // }


  setDefaultScale() {
    const frameDoc = this.getFrame();
    const iframe: any = document.getElementById('frameDoc');

    if (frameDoc == null) {
      return;
    }

    const element = frameDoc.querySelector('.page') as HTMLElement;


    if (element) {
      element.style.transform = `scale(${this.scale})`;
      this.width = this.originalWidth * this.scale;
      this.height = this.originalHeight * this.scale;
      iframe.style.height = this.height + 'px';
    }
  }

  onLoad() {
    this.pageNumber = 1;
    this.fnSearch.emit("1");
  }

  zoomOut() {
    const frameDoc = this.getFrame();
    // const element = frameDoc.querySelector('.page') as HTMLElement;
    const element = document.querySelector('.wrapp-iframe') as HTMLElement;

    const iframe: any = document.getElementById('frameDoc');
    if (this.scale > 0.2 && this.scale != 1) {

      this.scale -= 0.1;

      if (element) {
        element.style.transform = `scale(${this.scale})`;
        // this.width = this.originalWidth * this.scale;
        // this.height = this.originalHeight * this.scale;
        // iframe.style.height = this.height + 'px';
      }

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


  printPdf(baseDocumentId: any) {
    this.fnPrint.emit(baseDocumentId);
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
        // const layerElement = doc.querySelector(".layer") as HTMLElement;

        // layerElement!.style.left = "0px";

        elements.forEach((el) => {
          // Nếu đã attach listener thì bỏ qua
          if (el.hasAttribute('data-listener-attached')) return;

          // el.addEventListener('click', (event) => {
          //   const target = event.currentTarget as HTMLElement;
          //   const action = target.getAttribute('data-reporting-action');
          //   if (target.tagName === "IMG") {
          //     this.openDocument(action);
          //   }
          // });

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
    this.fnOpenDocument.emit(actionId);
  }


  changeTextSearch($event: any) {
    this.searchText = $event;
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
        totalPages = item;
        console.log(totalPages, ' total page');

        if (newValue <= totalPages && event.key === 'Enter' && newValue != this.pageNumber) {
          this.pageNumber = newValue;
          this.fnSearch.emit(this.pageNumber);
        } else {
          const input = document.getElementById("input_page") as HTMLInputElement;
          if (totalPages != newValue) {
            input.value = "1";
          } else {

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
        this.fnSearch.emit(this.pageNumber);
      }
    } else if (type == "prev") {
      const inputValue = this.pageNumber >= 1 ? parseInt(this.pageNumber) - 1 : this.pageNumber;
      this.pageNumber = inputValue;
      input.value = this.pageNumber;
      this.fnSearch.emit(this.pageNumber);
    } else if (type == "next") {
      const inputValue = this.pageNumber < totalPages ? parseInt(this.pageNumber) + 1 : this.pageNumber;
      this.pageNumber = inputValue;
      input.value = this.pageNumber;
      this.fnSearch.emit(this.pageNumber);
    } else if (type == "last") {
      const inputValue = totalPages;
      this.pageNumber = inputValue;
      this.fnSearch.emit(this.pageNumber);
      input.value = this.pageNumber;
    }
  }

  downloadPdf(baseDocId: any) {
    this.fnDownloadPdf.emit(baseDocId);
  }

  enforceMin(event: Event) {
    const input = event.target as HTMLInputElement;
    let newValue = Number(input.value);

    if (isNaN(newValue) || newValue < 1) {
      newValue = 1;
    }
    this.pageNumber = newValue;
  }
}
