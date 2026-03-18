// import { Inject, Injectable } from "@angular/core";
// import { jsPDF } from 'jspdf';
// import { Variable } from "./const/variable";
// import { addFontsToPDF, setFontsToPDF } from "./pdfService.service";
// import { LoadingService } from "../../loading.service";
// import { InvoiceService } from "../../api/invoice.service";
// import { ComponentStore } from '@ngrx/component-store';
// import { Observable, switchMap, tap } from "rxjs";
// import { tapResponse } from "@ngrx/operators";
// import { Router } from "@angular/router";


// interface IElementPosition {
//     x: number;
//     y: number;
//     width: number;
//     height: number;
// }

// interface IBackgroundConfig {
//     opacity: number;
//     url: string;
//     position: IElementPosition;
// }

// @Injectable({
//     providedIn: 'root'
// })
// export class PrintService {
//     isRemoveInforSection!: boolean;
//     unitMargin = 14;
//     unitFrameBorder = 2;
//     fontSizePageNumber = 8;
//     rowHeightUnit = 0.25;
//     maxSectionFromHeaderSellerBuyer = 400;
//     private hasWarmedUp = false;
//     apiUrl = "https://localhost:44310";
//     constructor(
//         @Inject(LoadingService) private loadingService: LoadingService,
//         // private authService: AuthService,
//         private invoiceService: InvoiceService,
//         // private invoiceStore: InvoiceStore,
//         private printStore: PrintStore
//     ) {

//     }

//     async print() {
//         await this.generatePDF();
//         // await this.gen();
//     }

//     async gen() {
//      this.printStore.printInvoice(null);
//     }

//     async generatePDF() {
//         const _this = this;
//         let heightOfTr;

//         function removeElement() {
//             const info = htmlNoInfoFooterSign.querySelector('#infoPayment1');
//             const sign = htmlNoInfoFooterSign.querySelector('#signatureInvoice');
//             const footer = htmlNoInfoFooterSign.querySelector('#footerInvoice');
//             if (info) {
//                 info.remove();
//             }
//             if (sign) {
//                 sign.remove();
//             }
//             if (footer) {
//                 footer.remove();
//             }
//         }

//         function findHeightOfTrInTable(): Map<string, number> {
//             const tbodyRows = elementRoot!.querySelectorAll(".tbody-products");
//             const rowHeightMap = new Map<string, number>();

//             if (tbodyRows) {
//                 tbodyRows.forEach(row => {
//                     const rect = row.getBoundingClientRect();
//                     const id = row.id || ""; // phòng trường hợp không có id

//                     if (id) {
//                         const heightInMm = _this.convertPxTomm(rect.height);
//                         rowHeightMap.set(id, heightInMm);


//                     }
//                 });
//             }

//             return rowHeightMap;
//         }
//         function findHeightOfTrInTable1(): any {
//             return 7;
//         }

//         function findHeghtOfFrame() {
//             return doc.internal.pageSize.height - _this.unitMargin;
//         }

//         function findHeightOfFooter() {
//             return (elementRoot!.querySelector("#footerInvoice") as HTMLElement).offsetHeight;
//             // return elementRoot!.querySelector("#footerInvoice")/?.getBoundingClientRect().height;
//         }

//         function removeFooter() {
//             elementWithoutFooter.querySelector("#footerInvoice")?.remove();
//         }

//         function translateLayout() {
//             elementWithoutFooter.style.transform = 'translate(30px, 30px)';
//         }

//         //element1 l
//         const elementRoot = document.getElementById('invoice-01');
//         const tableElement = document.getElementById('section-to-print');

//         if (elementRoot == null) {
//             return;
//         }

//         //get element để phục vụ cho trang đầu tiên
//         var elementWithoutFooter = elementRoot.cloneNode(true) as HTMLElement;
//         elementWithoutFooter.querySelector(".border_frame")?.setAttribute('style', 'border: none;');


//         translateLayout();

//         const footer: any = elementRoot.querySelector("#footerInvoice")?.cloneNode(true);

//         //là đối html không có info footer, signature
//         const htmlNoInfoFooterSign = elementRoot.cloneNode(true) as HTMLElement;

//         htmlNoInfoFooterSign.querySelector(".border_frame")?.setAttribute('style', 'border: none;');

//         // await new Promise(resolve => requestAnimationFrame(resolve));
//         // await document.fonts.ready;
//         // WARM UP (chỉ gọi 1 lần)
//         if (!this.hasWarmedUp) {
//             await this.warmUpDocHtml();
//             this.hasWarmedUp = true;
//         }

//         let doc = new jsPDF({
//             orientation: 'p', // Portrait mode, nếu muốn landscape thì dùng 'l'
//             unit: 'mm', // Đơn vị tính là mm
//             format: 'a4', // Kích thước giấy A4,
//             // unit: 'px' // Đơn vị thành pixels
//         });

//         //section caculate 
//         const heightOfFooter: any = this.convertPxTomm(findHeightOfFooter());


//         //xử lý phân trang tiếp theo nhé
//         const heightOfTheFrame = findHeghtOfFrame();

//         let heightOfTr1 = findHeightOfTrInTable();
//         heightOfTr = findHeightOfTrInTable1();




//         //end section 
//         // Add fonts to PDF
//         addFontsToPDF(doc);

//         //thực hien xoa cac section đi
//         removeElement();

//         removeFooter();

//         //hanlde background and frame for element without footer
//         await this.handleBackgroundAndFrame(doc, elementRoot, elementWithoutFooter);

//         //handle for next element no footer info sign
//         await this.handleBackgroundAndFrame(doc, elementRoot, htmlNoInfoFooterSign);

//         //set font to pdf
//         setFontsToPDF(doc);

//         //xử lý in nhiều trang nếu có
//         const { overflowElement, heightOfTheItem } = this.findOverflowRows(
//             elementRoot,
//             heightOfTheFrame,
//             heightOfFooter
//         );

//         if (heightOfTheItem - heightOfFooter > this.maxSectionFromHeaderSellerBuyer) {
//             alert("Vui lòng làm gọn seller or buyer block")
//             return;
//         }


//         const { remainingElement, removedRows, remainingRows } = this.removeTrInSection(
//             elementWithoutFooter,
//             overflowElement,
//             heightOfTheFrame,
//             heightOfTheItem,
//             heightOfFooter,
//             heightOfTr1
//         );


//         var elementRecursive: any = '';

//         if (overflowElement.length > 0) {
//             const ischeck = this.isRemoveOverflow(
//                 heightOfTr1,
//                 htmlNoInfoFooterSign,
//                 overflowElement,
//                 heightOfTheFrame,
//                 remainingRows,
//                 null,
//                 heightOfTheItem,
//                 heightOfFooter,
//                 []
//             );

//             elementRecursive = this.generateElement2Recursively(
//                 heightOfTr1,
//                 htmlNoInfoFooterSign,
//                 overflowElement,
//                 heightOfTheFrame,
//                 remainingRows,
//                 heightOfTheItem,
//                 null,
//                 heightOfTheItem,
//                 //is infor or sign or footer added
//                 ischeck,
//                 footer,
//                 heightOfFooter
//             );
//         }


//         const elements = [
//             (overflowElement.length > 0) ? remainingElement : elementWithoutFooter,
//             ...elementRecursive
//         ];

//         console.log(elements, 'elements');
//         const start = performance.now();

//         await this.renderPDFRecursive(doc, elements, 0, () => {
//             const end = performance.now();
//             const timeTaken = end - start;
//             this.addPageNumbers(doc);
//             this.saveAndDisplayPDF(doc);
//             console.log(`⏱️ Thời gian tạo PDF: ${timeTaken.toFixed(2)} ms`);

//         }, footer, heightOfFooter);
//         doc != null;
//     }

//     //hàm này thực hiện đệ qui để tạo ra các element2 bđ từ trang số 2 trở đi nhé
//     generateElement2Recursively(
//         heightOfTr: any,
//         element2: any,
//         overflowingRows: any,
//         pageHeight: any,
//         remainingRows: any,
//         //chiều cao header+seller+buyer
//         currentHeight: any,
//         currentElement: any = null,
//         //chiều cao header+seller+buyer
//         heightItem: any,
//         isRemoveOverflow: any,
//         footerInvoice?: any,
//         heightOfFooter?: any
//     ): any {

//         function removeTr(removedRows: any) {
//             removedRows.forEach((trToRemove: any) => {
//                 trToRemove.parentNode.removeChild(trToRemove);
//             });
//         }

//         if (!currentElement) {
//             currentElement = element2.cloneNode(true);
//         }

//         const unitTr = 0.5;
//         // var height = heightItem;

//         //những tr ở trang 1
//         let remainingContents = [...remainingRows];

//         //xử lý append các tr chính vào tbody.
//         let tableElement = currentElement.querySelector("#section-to-print tbody"); // Tìm bảng trong element2

//         const removedRows: Array<any> = [];
//         // var height = heightItem + heightOfFooter * unitTr;
//         //chiều cao từ header,seller,buyer,footer
//         var height = heightItem + heightOfFooter;

//         //xử lý xóa tr tbody trong element2 đi nếu có chỉ xử lý tbody trong ds sản phẩm thôi á
//         const isAction = remainingContents.length > 0 ? true : false;

//         let count = 0;
//         let isChangeOverflow = false;

//         if (isAction) {

//             let trChild = currentElement.querySelectorAll('.tbody-products');

//             remainingRows.forEach((row: any) => {
//                 const rowId = row.id; // Lấy id của dòng hiện tại từ remainingRows

//                 // Duyệt qua từng dòng tr trong trChild
//                 for (let i = 0; i < trChild.length; i++) {
//                     const tr = trChild[i];
//                     if (tr.id === rowId) {
//                         tr.parentNode.removeChild(tr); // Xóa tr khỏi phần tử cha
//                         break; // Dừng vòng lặp khi đã xóa
//                     }
//                 }
//             });

//             // //nếu xóa đi mà item còn lại vẫn lớn hơn thì xử lý kiểu gì

//             trChild = currentElement.querySelectorAll('.tbody-products');

//             if (trChild.length > 0) {

//                 const lengthOfTr = heightOfTr;

//                 trChild.forEach((row: any) => {
//                     // const rect = row.offsetHeight; 
//                     const rowHeight = lengthOfTr.get(row.id);

//                     if (height + rowHeight <= pageHeight) {
//                         remainingContents.push(row); // Dòng con này không vượt quá trang
//                         height += rowHeight; // Cộng dồn chiều cao
//                     } else {
//                         removedRows.push(row); // Dòng con này vượt quá trang, cần xóa
//                         count++;
//                     }
//                 });
//             }

//             if (count == 0 && removedRows.length <= 0) {
//                 isChangeOverflow = true;
//             }

//             if (count == 0 && trChild.length <= 0) {
//                 remainingContents = [];
//             }


//         }

//         if (removedRows.length > 0) {
//             removeTr(removedRows)
//         }


//         //xử lý danh sách sản phẩm
//         if (remainingContents.length > 0) {

//             if (isChangeOverflow == true) {
//                 overflowingRows = overflowingRows.slice(1);
//             }

//             const newElements: any = this.generateElement2Recursively(
//                 heightOfTr,
//                 element2,
//                 overflowingRows,
//                 pageHeight,
//                 remainingContents,
//                 currentHeight,
//                 element2.cloneNode(true),
//                 heightItem,
//                 isRemoveOverflow,
//                 footerInvoice,
//                 heightOfFooter
//             );

//             // //viet ham xử lý tính toán sẽ mợp với overflow khi mà nội dung nó vẫn còn thừa section
//             const caculateHeightOfGoods = this.caculateHeight(currentElement, heightItem, heightOfTr);

//             if (caculateHeightOfGoods <= pageHeight) {
//                 let heightCurrent = caculateHeightOfGoods;

//                 const appendedRows: HTMLElement[] = [];
//                 let i = 0;

//                 while (i < overflowingRows.length) {
//                     const row = overflowingRows[i];
//                     const rect = row.getBoundingClientRect();
//                     const rowHeight = this.convertPxTomm(rect.height);

//                     if (heightCurrent + rowHeight + this.fontSizePageNumber < pageHeight) {
//                         tableElement.appendChild(row.cloneNode(true));
//                         heightCurrent += rowHeight;
//                         appendedRows.push(row);
//                         i++;
//                     } else {
//                         break;
//                     }
//                 }
//             }


//             return [currentElement, ...newElements];
//         }

//         //thực hien remove overflow khi mà page chứa tr chứa được cả section inforpayment or signature


//         if (isRemoveOverflow.length > 0) {

//             let index = (isRemoveOverflow.length == 1) ? 1 : ((isRemoveOverflow.length == 2) ? 2 : 0)
//             overflowingRows = overflowingRows.slice(index);
//             isRemoveOverflow = false;

//             if (overflowingRows.length === 0) {
//                 // return [currentElement]; // Nếu không còn dòng nào để xử lý, trả về element2
//                 return []; // Nếu không còn dòng nào để xử lý, trả về element2
//             }
//         }

//         if (remainingContents.length <= 0) {
//             const trElements = currentElement.querySelectorAll('.tbody-products');
//             removeTr(trElements)
//         }



//         // Kiểm tra nếu có các dòng vượt quá
//         if (overflowingRows.length === 0) {

//             // return [currentElement]; // Nếu không còn dòng nào để xử lý, trả về element2
//             return [currentElement]; // Nếu không còn dòng nào để xử lý, trả về element2
//         }

//         const row = overflowingRows[0]; // Lấy dòng đầu tiên
//         const rect = row.getBoundingClientRect();

//         // const rowHeight = rect.height * 0.25 //; // Chiều cao của dòng
//         const rowHeight = this.convertPxTomm(rect.height) //; 


//         // Kiểm tra nếu chiều cao cộng dồn vượt quá giới hạn của `element2`
//         if (currentHeight + rowHeight > pageHeight) {

//             // Nếu vượt quá, tạo một element2 mới và gọi lại đệ quy để xử lý phần còn lại
//             const newElements: any = this.generateElement2Recursively(
//                 heightOfTr,
//                 element2,
//                 overflowingRows,
//                 pageHeight,
//                 [],
//                 heightItem,
//                 element2.cloneNode(true),
//                 heightItem,
//                 isRemoveOverflow,
//                 footerInvoice,
//                 heightOfFooter
//             );

//             return [currentElement, ...newElements]; // Trả về `element2` hiện tại và các element2 tiếp theo
//         }

//         // Thêm dòng vào `element2` hiện tại
//         tableElement.appendChild(row.cloneNode(true));

//         currentHeight += rowHeight; // Cộng dồn chiều cao


//         // Gọi lại đệ quy để xử lý các dòng tiếp theo
//         return this.generateElement2Recursively(
//             heightOfTr,
//             element2,
//             overflowingRows.slice(1),
//             pageHeight,
//             [],
//             //phục vụ cho cộng dồn height giữa các tr
//             currentHeight,
//             currentElement,
//             //chỉ phục vụ cho tr in table
//             heightItem,
//             isRemoveOverflow,
//             footerInvoice,
//             heightOfFooter
//         );
//     }

//     //thực hiện kiểm tra xem trang (trang cuối cùng có tr) có tr đủ để cho 1 overflow infor or sign section chả hạn append vào không
//     isRemoveOverflow(
//         heightOfTr: any,
//         elementPage: any,
//         overflowingRows: any,
//         pageHeight: any,
//         remainingRows: any,
//         // currentHeight = 0,
//         currentElement: any = null,
//         heightItem: any,
//         heightOfFooter: any,
//         result = [] // Default `result` to an empty array
//     ) {
//         // this.generatePDF();

//         function removeTr(removedRows: any) {
//             removedRows.forEach((trToRemove: any) => {
//                 trToRemove.parentNode.removeChild(trToRemove);
//             });
//         }

//         if (!currentElement) {
//             currentElement = elementPage.cloneNode(true);
//         }

//         const unitTr = 0.5;
//         // var height = heightItem;
//         let results: any = [...result];
//         //những tr ở trang 1
//         let remainingContents = [...remainingRows];
//         //xử lý append các tr chính vào tbody.
//         let tableElement = currentElement.querySelector("#section-to-print tbody"); // Tìm bảng trong element2

//         const removedRows: Array<any> = [];
//         // var height = heightItem + heightOfFooter * unitTr;
//         //chiều cao từ header,seller,buyer,footer
//         var height = heightItem + heightOfFooter;

//         //xử lý xóa tr tbody trong element2 đi nếu có chỉ xử lý tbody trong ds sản phẩm thôi á
//         const isAction = remainingContents.length > 0 ? true : false;

//         let count = 0;
//         let isChangeOverflow = false;

//         if (isAction) {

//             let trChild = currentElement.querySelectorAll('.tbody-products');

//             remainingRows.forEach((row: any) => {
//                 const rowId = row.id; // Lấy id của dòng hiện tại từ remainingRows

//                 // Duyệt qua từng dòng tr trong trChild
//                 for (let i = 0; i < trChild.length; i++) {
//                     const tr = trChild[i];
//                     if (tr.id === rowId) {
//                         tr.parentNode.removeChild(tr); // Xóa tr khỏi phần tử cha
//                         break; // Dừng vòng lặp khi đã xóa
//                     }
//                 }
//             });

//             // //nếu xóa đi mà item còn lại vẫn lớn hơn thì xử lý kiểu gì

//             trChild = currentElement.querySelectorAll('.tbody-products');

//             if (trChild.length > 0) {

//                 const lengthOfTr = heightOfTr;

//                 trChild.forEach((row: any) => {
//                     // const rect = row.offsetHeight; 
//                     const rowHeight = lengthOfTr.get(row.id);

//                     if (height + rowHeight <= pageHeight) {
//                         remainingContents.push(row); // Dòng con này không vượt quá trang
//                         height += rowHeight; // Cộng dồn chiều cao
//                     } else {
//                         removedRows.push(row); // Dòng con này vượt quá trang, cần xóa
//                         count++;
//                     }
//                 });
//             }

//             if (count == 0 && removedRows.length <= 0) {
//                 isChangeOverflow = true;
//             }

//             if (count == 0 && trChild.length <= 0) {
//                 remainingContents = [];
//             }


//         }

//         if (removedRows.length > 0) {
//             removeTr(removedRows)
//         }


//         //xử lý danh sách sản phẩm
//         if (remainingContents.length > 0) {

//             if (isChangeOverflow == true) {
//                 overflowingRows = overflowingRows.slice(1);
//             }

//             results = this.isRemoveOverflow(
//                 heightOfTr,
//                 elementPage,
//                 overflowingRows,
//                 pageHeight,
//                 // [],
//                 remainingContents,
//                 elementPage.cloneNode(true),
//                 heightItem,
//                 heightOfFooter,
//                 results // Truyền kết quả qua đệ quy
//             );

//             // //viet ham xử lý tính toán sẽ mợp với overflow khi mà nội dung nó vẫn còn thừa section
//             const caculateHeightOfGoods = this.caculateHeight(currentElement, heightItem, heightOfTr);

//             if (caculateHeightOfGoods <= pageHeight) {
//                 let heightCurrent = caculateHeightOfGoods;

//                 const appendedRows: HTMLElement[] = [];
//                 let i = 0;

//                 while (i < overflowingRows.length) {
//                     const row = overflowingRows[i];
//                     const rect = row.getBoundingClientRect();
//                     const rowHeight = this.convertPxTomm(rect.height);

//                     if (heightCurrent + rowHeight + this.fontSizePageNumber <= pageHeight) {
//                         tableElement.appendChild(row.cloneNode(true));
//                         heightCurrent += rowHeight;
//                         appendedRows.push(row);
//                         const rowId = row.id;
//                         results.push(rowId); // Thêm true vào mảng results khi dòng thỏa mãn điều kiện

//                         i++;
//                     } else {
//                         break;
//                     }
//                 }
//             }

//             return results;
//         }

//         return results; // Kết quả cuối cùng của đệ quy
//     }

//     //remove tr in each section
//     private removeTrInSection = (
//         elementPage: any,
//         overflowTrs: any,
//         pageHeight: any,
//         heightOfHeaderSellerBuyerGoodSection: any,
//         heightOfFooter?: any,
//         heightOfTrInTable?: any
//     ) => {
//         // const unitRow = 0.5;
//         const unitRow = 0.25;
//         // Duyệt qua từng dòng trong mảng trs
//         // let currentHeight = heightOfHeaderSellerBuyerGoodSection + heightOfFooter * unitRow; // Chiều cao hiện tại đã điền vào trang
//         let currentHeight = heightOfHeaderSellerBuyerGoodSection + heightOfFooter; // Chiều cao hiện tại đã điền vào trang
//         var remainingElement = elementPage;
//         let remainingRows: any = []; // Mảng lưu các dòng chưa bị loại bỏ (đủ trang)
//         let removedRows: any = []; // Mảng lưu các dòng đã bị loại bỏ (tràn trang)


//         overflowTrs.forEach((tr: any) => {

//             const trId = tr.id;  // Lấy ID của dòng tr hiện tại
//             if (trId) {  // Kiểm tra nếu dòng tr có id
//                 // Tìm trong element xem có phần tử tr có id đó không
//                 const trToRemove = elementPage.querySelector(`#${trId}`);

//                 if (trId == "goodsInvoice1") {
//                     const trChild = trToRemove.querySelectorAll('.tbody-products');


//                     const lengthOfTr = heightOfTrInTable;



//                     trChild.forEach((row: any) => {

//                         const rect = row.offsetHeight;

//                         //phải xử lý sau nhé
//                         const rowHeight = lengthOfTr.get(row.id);

//                         if (currentHeight + rowHeight <= pageHeight) {
//                             remainingRows.push(row); // Dòng con này không vượt quá trang
//                             currentHeight += rowHeight; // Cộng dồn chiều cao
//                         } else {

//                             removedRows.push(row); // Dòng con này vượt quá trang, cần xóa
//                             // removeFlag = true; // Đánh dấu cần xóa trToRemove
//                         }
//                     });

//                 } else {

//                     if (trToRemove) {
//                         trToRemove.parentNode.removeChild(trToRemove);  // Loại bỏ dòng tr khỏi element
//                     }
//                 }
//             }
//         });

//         removedRows.forEach((trToRemove: any) => {
//             trToRemove.parentNode.removeChild(trToRemove); // Loại bỏ dòng tr khỏi element
//         });


//         return { remainingElement, removedRows, remainingRows };
//     };

//     // Hàm tính toán các phần tử `tr` vượt quá chiều cao trang
//     //return ve overflowElement là các tr vuot qua, height from header,seller,buyer total
//     findOverflowRows(
//         elementRoot: any,
//         pageHeight: any,
//         footerHeight?: any
//     ) {
//         function caculateHeight(): any {
//             const theaderGoods = document.getElementById("theadGoods");
//             const tbodyPosition = document.getElementById("tbodyPosition");
//             const theaderHeight = theaderGoods?.getBoundingClientRect().height;
//             const tbodyPositionHeight = tbodyPosition?.getBoundingClientRect().height;
//             const result = theaderHeight! + tbodyPositionHeight!;
//             return result;
//         }
//         const rowHeightUnit = this.rowHeightUnit;

//         const trIds = [
//             'headerInvoice',
//             'sellerInvoice',
//             'buyerInvoice',
//             'goodsInvoice1'
//         ]
//         // const rows = tableElement.querySelectorAll('> tr'); 
//         const rows: any = elementRoot.querySelectorAll('#section-to-print tr.get');

//         // let currentHeight = footerHeight * rowHeightUnit; // Chiều cao tích lũy trên trang
//         let currentHeight = footerHeight; // Chiều cao tích lũy trên trang


//         const overflowRows: any = []; // Lưu trữ các dòng vượt quá chiều cao trang

//         var heightOfTheItem = 0;

//         // Duyệt qua từng dòng `tr`
//         // Duyệt qua các `tr` và tính toán chiều cao
//         for (let i = 0; i < rows.length; i++) {
//             const rect = rows[i].getBoundingClientRect(); // Lấy thông tin vị trí và kích thước của dòng
//             const trId = rows[i].id;  // Lấy ID của dòng tr hiện tại
//             // const rowHeight = rect.height * rowHeightUnit; // Chiều cao dòng hiện tại

//             const rowHeight = this.convertPxTomm(rect.height); // Chiều cao dòng hiện tại

//             if (trIds.includes(trId)) {

//                 heightOfTheItem = currentHeight;
//             }

//             currentHeight += rowHeight; // Cộng dồn chiều cao

//             if (currentHeight > pageHeight && trId != "footerInvoice") {
//                 overflowRows.push(rows[i])// Lưu dòng hiện tại vượt quá
//             }
//         }
//         heightOfTheItem += this.convertPxTomm(caculateHeight()) - footerHeight;
//         // Trả về mảng các `id` dòng `tr` vượt quá
//         return { overflowElement: overflowRows, heightOfTheItem };
//     }

//     async renderPDFRecursive(
//         doc: any,
//         elements: any,
//         currentIndex: any,
//         callback: any,
//         footer: any,
//         footerHeight: any
//     ) {


//         const _this = this;

//         // If all elements have been processed, call the callback
//         if (currentIndex >= elements.length) {
//             callback();
//             return;
//         }

//         const currentElement = elements[currentIndex];

//         //find the footer currentElement
//         doc.addPage();
//         await this.addFrameToInvoice(doc);
//         this.addFooter(doc, footer, footerHeight);

//         currentElement.style.transform = 'translate(35px, 35px)';
//         currentElement.querySelectorAll('*').forEach((el: any) => {
//             el.style.transition = 'none';
//             el.style.animation = 'none';
//         });


//         await doc.html(currentElement, {
//             callback: () => {
//                 setFontsToPDF(doc);
//             },
//             width: 193,
//             windowWidth: 800,
//             useCORS: true,
//             allowTaint: false,
//             autoPaging: false,
//             html2canvas: {
//                 backgroundColor: 'transparent',
//                 logging: false, // Tắt log
//                 useCORS: true, // Nếu có hình ảnh từ domain khác
//                 allowTaint: false, // Không cho phép taint image nếu có CORS
//                 removeContainer: true, // Xóa canvas khỏi DOM sau khi xong
//             },
//         });

//         // Gọi đệ quy tiếp cho phần tử tiếp theo
//         await _this.renderPDFRecursive(doc, elements, currentIndex + 1, callback, footer, footerHeight);
//     };

//     caculateHeight(element: any, heightOfTheItem: any, heightOfTr: any) {
//         // const unitTr = 10
//         const trChild = element.querySelectorAll('.tbody-products');

//         const lengthOfTr = heightOfTr;
//         let height = 0;
//         if (trChild.length > 0) {
//             trChild.forEach((row: any) => {
//                 // const rect = row.offsetHeight; 
//                 const rowHeight = lengthOfTr.get(row.id);
//                 height += rowHeight; // Cộng dồn chiều cao
//             });
//         }

//         return heightOfTheItem + height;
//     }

//     //điều kien max height của footer là 25.5mm
//     addFooter(doc: any, footer?: any, footerHeight?: any) {
//         const _this = this;


//         function calculateHeight(
//             pageHeight: number,
//             topMargin: number,
//             bottomMargin: number,
//             footerHeight: number
//         ): number {
//             const maxWidth = 25.5;
//             //cong thuc chuyen px to mm
//             let footerHeightMm = (footerHeight);

//             if (footerHeightMm > maxWidth) {
//                 footerHeightMm = maxWidth;
//             }
//             // Vị trí "muốn" đặt footer sát mép dưới
//             let footerY = pageHeight - footerHeightMm + _this.unitMargin - _this.fontSizePageNumber // 8 la font size cua page number;

//             return footerY;
//         }


//         const footerNode: any = footer.cloneNode(true);
//         const width = doc.internal.pageSize.width - _this.unitMargin;
//         let height = calculateHeight(doc.internal.pageSize.height, _this.unitMargin, _this.unitMargin, footerHeight);


//         if (footer) {
//             footerNode.style.transform = `translate(${_this.unitMargin - this.unitFrameBorder}mm, ${height}mm)`;
//         }

//         doc.html(footerNode, {
//             callback: function (doc: any) {
//             },
//             width: width,
//             windowWidth: 800,
//             autoPaging: false,
//             html2canvas: {
//                 backgroundColor: 'transparent'
//             }
//         });
//     }

//     async addFrameToInvoice(doc: any) {
//         const _this = this;
//         function setFrame() {
//             opacityFrame = Math.min(Math.max(Number(opacityFrame), 0), 1);
//             if (opacityFrame != 1) {
//                 doc.setGState(new doc.GState({ opacity: opacityFrame }));
//             }

//             const totalPages = 2;
//             for (let i = 1; i <= totalPages; i++) {
//                 _this.addBackgroundImage(doc, backgroundImage, opacityFrame);
//             }
//             doc.setGState(new doc.GState({ opacity: 1 }));
//         }
//         const elementRoot = document.getElementById(Variable.ID_INVOICE);

//         if (!elementRoot) {
//             return;
//         }

//         const element = elementRoot.cloneNode(true) as Element;
//         const frameElement = document.querySelector(Variable.CLASS_FRAME) as HTMLElement;
//         const frameElement1 = element.querySelector(Variable.CLASS_FRAME) as HTMLElement;

//         let { urlFrame, opacityFrame } = this.getFrameConfig(frameElement);

//         const backgroundImage = new Image();
//         backgroundImage.crossOrigin = 'Anonymous';

//         if (urlFrame.includes(this.apiUrl)) {
//             await this.convertImageToBase64(urlFrame).then((base64: string) => {
//                 if (base64) {
//                     backgroundImage.src = base64;
//                     if (frameElement1 != null) {
//                         frameElement1.style.setProperty(Variable.FRAME_PROPERTY, 'url("")');
//                     }
//                     setFrame();
//                 } else {
//                     _this.drawBorder(doc);
//                 }
//             });
//         }
//         else if (urlFrame != '') {
//             backgroundImage.src = urlFrame;
//             if (frameElement1 != null) {
//                 frameElement1.style.setProperty(Variable.FRAME_PROPERTY, 'url("")');
//             }
//             setFrame();
//         } else {
//             _this.drawBorder(doc);
//         }
//     }

//     drawBorder(doc: jsPDF) {
//         const width = doc.internal.pageSize.width - this.unitMargin; // Chiều rộng trang trừ margin
//         const height = doc.internal.pageSize.height - this.unitMargin; // Chiều cao trang trừ margin

//         // Vẽ border quanh ảnh nền
//         const borderMargin = 0.2; // Độ dày của border
//         doc.setLineWidth(borderMargin); // Thiết lập độ dày của border
//         doc.rect(7, 7, width, height); // Vẽ border quanh ảnh nền
//     }

//     addBackgroundImage(doc: any, urlFrame: any, opacity = 1) {

//         // Xác định kích thước ảnh nền
//         opacity = Math.min(Math.max(Number(opacity), 0), 1); // Giới hạn giá trị opacity

//         const offsetX = 7; // Khoảng cách từ trái
//         const offsetY = 7; // Khoảng cách từ trên

//         const width = doc.internal.pageSize.width - this.unitMargin; // Chiều rộng trang trừ margin
//         const height = doc.internal.pageSize.height - this.unitMargin; // Chiều cao trang trừ margin
//         // const width = doc.internal.pageSize.width - 14; // Chiều rộng trang trừ margin
//         // const height = doc.internal.pageSize.height - 15; // Chiều cao trang trừ margin
//         // doc.setGState(new doc.GState({ opacity: opacity }));

//         // Vẽ ảnh nền vào PDF
//         doc.addImage(urlFrame, 'JPEG', offsetX, offsetY, width, height);


//         // doc.setGState(new do c.GState({ opacity: 1 }));
//         // Vẽ border quanh ảnh nền
//         const borderMargin = 0.2; // Độ dày của border
//         doc.setLineWidth(borderMargin); // Thiết lập độ dày của border
//         doc.rect(7, 7, width, height); // Vẽ border quanh ảnh nền
//     }

//     async handleBackgroundAndFrame(doc: jsPDF, element: HTMLElement, elementToGet: HTMLElement) {
//         const bgElementFrom = elementToGet.querySelector(Variable.CLASS_BG) as HTMLElement;
//         const frameElementFrom = elementToGet.querySelector(Variable.CLASS_FRAME) as HTMLElement;


//         const bgElement = element.querySelector(Variable.CLASS_BG) as HTMLElement;
//         const frameElement = element.querySelector(Variable.CLASS_FRAME) as HTMLElement;

//         if (!bgElement || !frameElement) return;

//         let bgConfig = this.getBackgroundConfig(bgElement);

//         const { urlFrame, opacityFrame } = this.getFrameConfig(frameElement);

//         const bgUrl = bgConfig.url;

//         if (bgUrl.includes(this.apiUrl)) {

//             await this.convertImageToBase64(bgUrl).then((base64: any) => {

//                 bgConfig.url = base64;
//                 this.addBackgroundImageToElement(doc, bgConfig, bgElementFrom);
//             });

//         } else if (bgUrl) {

//             this.addBackgroundImageToElement(doc, bgConfig, bgElementFrom);

//         }
//         if (urlFrame.includes(this.apiUrl)) {
//             //thực hien viec call api to convert image to base64
//             const frameUrl = urlFrame;
//             await this.convertImageToBase64(frameUrl).then((base64: any) => {

//                 this.addFrame(doc, base64, frameElementFrom);
//             });
//         } else
//             if (urlFrame) {
//                 this.addFrame(doc, urlFrame, frameElementFrom);
//             }
//     }

//     private getBackgroundConfig(element: HTMLElement): IBackgroundConfig {
//         const computedStyle = window.getComputedStyle(element);
//         const backgroundUrl = computedStyle.getPropertyValue(Variable.BG_PROPERTY);
//         const opacity = parseFloat(computedStyle.getPropertyValue(Variable.BG_OPACITY) || '1');
//         const url = backgroundUrl.replace(/url\(["']?([^"']*)["']?\)/, '$1');

//         const topValue = computedStyle.top;
//         const leftValue = computedStyle.left;
//         const widthValue = computedStyle.width;
//         const heightValue = computedStyle.height;

//         const rect = element.getBoundingClientRect();
//         return {
//             opacity,
//             url,
//             position: {
//                 // x: rect.left,
//                 // y: rect.top,
//                 x: parseInt(leftValue),
//                 y: parseInt(topValue),
//                 width: parseInt(widthValue),
//                 height: parseInt(heightValue)
//             }
//         };
//     }

//     private getFrameConfig(element: HTMLElement): any {
//         const computedStyleFrame = window.getComputedStyle(element);
//         const frameUrl = computedStyleFrame.getPropertyValue(Variable.FRAME_PROPERTY);
//         const urlFrame = frameUrl.replace(/url\(["']?([^"']*)["']?\)/, '$1');
//         let opacityFrame: any = computedStyleFrame.getPropertyValue(Variable.FRAME_OPACITY);


//         return { opacityFrame, urlFrame };
//     }

//     //thực hiện thêm image tag vào bg element từ element without footer block
//     private addBackgroundImageToElement(doc: jsPDF, config: IBackgroundConfig, bgEl: any): void {
//         function removePxAddAndConvertBack(numberWithPx: any, valueToAdd?: any) {
//             const number = parseFloat(numberWithPx.replace("px", ""));
//             const result = number;
//             return `${result}px`; // Thêm lại "px"
//         }
//         let base64UrlBg: any = "";
//         const backgroundImageBg = new Image();

//         backgroundImageBg.crossOrigin = 'Anonymous';


//         if (config.url) {
//             backgroundImageBg.src = config.url;

//             bgEl.style.setProperty('--background-bg', 'url("")');

//             backgroundImageBg.src = config.url;

//             backgroundImageBg.onload = () => {
//                 // Sau đó chèn base64UrlBg vào DOM...
//                 base64UrlBg = this.drawBackgroundImage(config.opacity, backgroundImageBg);
//                 // // Thay thế placeholder bằng ảnh
//                 bgEl.innerHTML = `<img src="${base64UrlBg}"  width="100%" height="100%"/>`;
//             };

//             // // Thay thế placeholder bằng ảnh
//             // bgEl.innerHTML = `<img src="${base64UrlBg}" style="opacity: 0.4" width="100%" height="100%"/>`;

//             bgEl.style.top = `${config.position.x}`;
//             // bgElement1.style.left = removePxAddAndConvertBack(leftValue);
//             bgEl.style.left = `${config.position.y}`;
//             bgEl.style.width = `${config.position.width}`;
//             bgEl.style.height = `${config.position.height}`;


//         }
//     }

//     private addFrame(doc: jsPDF, urlFrame: string, frame: any) {
//         const backgroundImage = new Image();
//         backgroundImage.crossOrigin = 'Anonymous';

//         let checkFrame = false;
//         if (urlFrame) {
//             checkFrame = true;
//             backgroundImage.src = urlFrame;
//             frame.style.setProperty(Variable.FRAME_PROPERTY, 'url("")');
//         }

//         frame.style.border = "none"
//     }

//     private drawBackgroundImage(opacity: any, backgroundImageBg: any) {
//         const canvas = document.createElement('canvas');
//         const ctx = canvas.getContext('2d');
//         if (ctx == null) {
//             return;
//         }
//         const dpr = window.devicePixelRatio || 1;

//         // Kích thước hiển thị mong muốn (CSS size)
//         const displayWidth = 500; // chiều rộng hiển thị (CSS)
//         const displayHeight = 500; // chiều cao hiển thị (CSS)

//         // Điều chỉnh kích thước thực tế
//         canvas.width = displayWidth * dpr;
//         canvas.height = displayHeight * dpr;

//         // Điều chỉnh kích thước hiển thị CSS
//         canvas.style.width = `${displayWidth}px`;
//         canvas.style.height = `${displayHeight}px`;

//         // Scale context
//         ctx.scale(dpr, dpr);


//         const opacity1 = opacity; // Giá trị opacity (từ 0 tới 1)
//         ctx.globalAlpha = opacity1;

//         // Vẽ ảnh lên canvas
//         ctx.drawImage(backgroundImageBg, 0, 0, displayWidth, displayHeight);

//         // Chuyển canvas thành base64 mới
//         const base64WithOpacity = canvas.toDataURL('image/png');


//         return base64WithOpacity;

//     }

//     private addPageNumbers(doc: jsPDF): void {
//         const totalPages = doc.getNumberOfPages();
//         const unitMargin = this.unitMargin - this.unitFrameBorder // la do rong max cua frame;

//         doc.deletePage(1); // Xóa trang đầu tiên
//         for (let i = 1; i <= totalPages - 1; i++) {
//             doc.setPage(i);
//             const x = doc.internal.pageSize.width - unitMargin;
//             const y = doc.internal.pageSize.height - unitMargin;
//             doc.setFont("Times New Roman", "normal");  // Sử dụng font regular
//             doc.setFontSize(this.fontSizePageNumber);
//             if (i > 1) {
//                 doc.text(`Tiếp theo trang trước : Trang ${i}/${totalPages - 1}`, x, y, { align: 'right' });
//             } else {
//                 doc.text(`Trang: ${i}/${totalPages - 1}`, x, y, { align: 'right' });
//             }
//         }
//     }

//     private saveAndDisplayPDF(doc: jsPDF): void {
//         const pdfBlob = doc.output('blob');
//         const pdfUrl = URL.createObjectURL(pdfBlob);
//         window.open(pdfUrl, '_blank');
//         URL.revokeObjectURL(pdfUrl);
//         doc.save('invoice.pdf');
//         (doc as any) = null; // Giải phóng tham chiếu để GC có thể thu hồi bộ nhớ
//     }

//     private async convertImageToBase64(url: string): Promise<string> {
//         try {
//             const response = await fetch(url);
//             if (!response.ok) throw new Error('Failed to fetch image');

//             const blob = await response.blob();

//             return await new Promise<string>((resolve, reject) => {
//                 const reader = new FileReader();
//                 reader.onloadend = () => {
//                     const base64String = reader.result as string;
//                     resolve(base64String);
//                 };
//                 reader.onerror = () => {
//                     reject('Error reading blob as base64');
//                 };
//                 reader.readAsDataURL(blob);
//             });
//         } catch (error) {
//             return '';
//         }
//     }

//     convertPxTomm(number: any) {
//         return number * 25.4 / 96;
//     }

//     async warmUpDocHtml() {
//         const dummy = document.createElement('div');
//         dummy.innerText = 'dummy';
//         dummy.style.fontSize = '12px';
//         dummy.style.visibility = 'hidden'; // ẩn đi
//         document.body.appendChild(dummy);

//         await new Promise<void>((resolve) => {
//             new jsPDF().html(dummy, {
//                 callback: () => {
//                     document.body.removeChild(dummy);
//                     console.log("✅ jsPDF/html2canvas warmed up.");
//                     resolve();
//                 },
//                 html2canvas: {
//                     logging: false,
//                     useCORS: true,
//                     allowTaint: false,
//                 },
//             });
//         });
//     }
// }



// export interface InvoiceState {
//     getInvoiceLoading: boolean;
//     totalInvoice: number;

//     //invoice create screeen
//     getDefaultInvoiceLoading: boolean;
//     totalDefaultInvoice: number;

//     //form invoice
//     getFormInvoiceLoading: boolean;
//     invoiceInfo: any

// }

// @Injectable({ providedIn: 'root' })
// export class PrintStore extends ComponentStore<InvoiceState> {
//     constructor(
//         private router: Router,
//         private invoiceService: InvoiceService,

//     ) {
//         super(<InvoiceState>{
//             getInvoiceLoading: false,
//             invoiceList: [],
//             totalInvoice: 0,
//             //invoice default list
//             getDefaultInvoiceLoading: false,
//             invoiceDefaultList: [],
//             totalDefaultInvoice: 0,
//             // form invoice
//             getFormInvoiceLoading: false,
//             invoiceInfo: null
//         });
//     }

//     readonly totalInvoice$ = this.select((state) => state.totalInvoice);
//     readonly getInvoiceLoading$ = this.select((state) => state.getInvoiceLoading);

//     // invoice default list
//     readonly totalDefaultInvoice$ = this.select((state) => state.totalDefaultInvoice);
//     readonly getDefaultInvoiceLoading$ = this.select((state) => state.getDefaultInvoiceLoading);
//     // editedit
//     readonly getInfoInvoice$ = this.select((state) => state.invoiceInfo);

//     readonly printInvoice = this.effect((param$: Observable<any>) => param$.pipe(
//         tap(() => this.patchState({ getFormInvoiceLoading: true })),
//         switchMap((param) => this.invoiceService.printInvoice(param).pipe(
//             tapResponse((response) => {
//                 console.log('print InvoiceInvoice', response);
//                 this.patchState({ getFormInvoiceLoading: false });
//                 // void this.router.navigate(['invoice']);
//             }, error => {
//                 console.log(error);
//             })
//         ))
//     ));


// }
