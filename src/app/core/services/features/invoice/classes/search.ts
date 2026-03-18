// import { Inject } from "@angular/core";
// import {  InvoiceObject } from "../interfaces/invoice-editor.interface";
// import $ from 'jquery'
// import { IInvoiceCore } from "../core/invoice-core.interface";

// export class SearchInvoice  {

//     invoiceCore!:IInvoiceCore;

//     // constructor(@Inject(InvoiceApp) private invoiceApp:InvoiceApp) {
//     //     this.invoiceCore = invoiceApp.initInvoice();
//     //     this.init();
//     // }

//     init() {
//         this.searchInvoice();
//     }

//     searchInvoice(): void {
//         const _this = this;
//         let xmlContent = ""; // Holds XML content

//         // Initialize file upload events
//         function setupFileUpload() {
//             $("#choose-file-xml").off("click").on("click", () => {
//                 $("#fFile").click();
//             });

//             $("#fFile").off("change").on("change", function () {
//                 const file = (this as HTMLInputElement).files?.[0];
//                 if (file) {
//                     const reader = new FileReader();
//                     reader.onload = (e) => {
//                         xmlContent = e.target?.result as string || ""; // Store XML content
//                     };
//                     reader.readAsText(file); // Read file content
//                 }
//             });
//         }

//         // Validate XML and extract ID
//         function validateXML(xml: string): string {
//             const parser = new DOMParser();
//             const xmlDoc = parser.parseFromString(xml, "application/xml");

//             // Check for parsing errors
//             const parseErrors = xmlDoc.getElementsByTagName("parsererror");
//             if (parseErrors.length > 0) {
//                 throw new Error("File XML không đúng định dạng!");
//             }

//             // Find the required node
//             const ttinNode = xmlDoc.querySelector("DLHDon > TTChung > TTKhac > TTin");
//             if (!ttinNode) {
//                 throw new Error("Không tìm thấy nút TTin trong file XML!");
//             }

//             // Extract the last `TTruong` node
//             const lastTTruongNode = ttinNode.querySelector("DLieu");
//             if (!lastTTruongNode || !lastTTruongNode.textContent) {
//                 throw new Error("Không tìm thấy dữ liệu hợp lệ trong file XML!");
//             }

//             return lastTTruongNode.textContent.trim();
//         }

//         // Remove existing view
//         function removeView() {
//             $("#acman_invoice_view").remove();
//         }

//         // Setup search button click event
//         function setupSearchButton() {
//             $("#btnSearchInvoice").off("click").on("click", async () => {
//                 if (!xmlContent) {
//                     alert("Vui lòng chọn file XML trước!");
//                     return;
//                 }

//                 try {
//                     // Validate XML and extract ID
//                     const id = validateXML(xmlContent);



//                     // Check if ID exists in the system
//                     const validIds = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];
//                     if (!validIds.includes(id)) {
//                         alert("ID không tồn tại trong hệ thống!");
//                         return;
//                     }

//                     // Find invoice by ID
//                     const invoice: any = _this.invoiceApp.invoices.find((item: any) => item.id + "" == id);
//                     if (!invoice) {
//                         alert("Hóa đơn không tìm thấy trong dữ liệu hệ thống!");
//                         return;
//                     }

//                     // Display invoice
//                     _this.invoiceCore.displayToView(invoice.xmlUrl, invoice.xslUrl, "acman_invoice_view");
//                     _this.invoiceApp.print(true, true);
//                 } catch (error) {
//                     alert((error as Error).message);
//                 }
//             });
//         }

//         // Initialize events
//         setupFileUpload();
//         setupSearchButton();
//     }
// }