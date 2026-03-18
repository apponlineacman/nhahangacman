// import jsPDF from 'jspdf';
// import { Injectable } from '@angular/core';
// import { fontBold, fontBoldItalic, fontItalic, fontRegular } from './fonts/font-base64';
// // Cache để lưu trạng thái font đã load
// const fontCache: { [key: string]: boolean } = {};
// const fontCachePerDoc = new WeakMap<jsPDF, Set<string>>();

// const fontMap: {
//     [fontName: string]: {
//         [style: string]: { fileName: string; base64: string };
//     };
// } = {
//     'Times New Roman': {
//         normal: { fileName: 'times_new_roman_regular.ttf', base64: fontRegular },
//         bold: { fileName: 'times_new_roman_bold.ttf', base64: fontBold },
//         italic: { fileName: 'times_new_roman_italic.ttf', base64: fontItalic },
//         bolditalic: { fileName: 'times_new_roman_bold_italic.ttf', base64: fontBoldItalic },
//     },
//     // 'Arial': {
//     //     normal: { fileName: 'arial_regular.ttf', base64: fonts.fontArialRegularBase64 },
//     //     bold: { fileName: 'arial_regular_bold.ttf', base64: fonts.fontArialBoldBase64 },
//     //     italic: { fileName: 'arial_italic.ttf', base64: fonts.fontArialItalicBase64 },
//     //     bolditalic: { fileName: 'arial_bold_italic.ttf', base64:fonts.fontArialBoldItalicBase64 },
//     // },
//     // 'Garamond': {
//     //     normal: { fileName: 'garamound_regular.ttf', base64: fontEBGaramondRegularBase64 },
//     //     bold: { fileName: 'garamound_regular_bold.ttf', base64: fontEBGarnamondBoldBase64 },
//     //     italic: { fileName: 'garamound_italic.ttf', base64: fontEBGaramondItalicBase64 },
//     //     bolditalic: { fileName: 'garamound_bold_italic.ttf', base64: fontEBGaramondBoldItalicbase64 },
//     // },
//     // 'Lucida Sans': {
//     //     normal: { fileName: 'lucidasans_regular.ttf', base64: fontLucaRegularBase64 },
//     //     bold: { fileName: 'lucidasans_regular_bold.ttf', base64: fontLucaBoldBase64 },
//     //     italic: { fileName: 'lucidasans_italic.ttf', base64: fontLucaItalicBase64 },
//     //     bolditalic: { fileName: 'lucidasans_bold_italic.ttf', base64: fontLucaBoldItalicBase64 },
//     // },
//     // 'Calibri': {
//     //     normal: { fileName: 'calibri_regular.ttf', base64: fontCalibriRegularBase64 },
//     //     bold: { fileName: 'calibri_regular_bold.ttf', base64: fontCalibriBoldBase64 },
//     //     italic: { fileName: 'calibri_italic.ttf', base64: fontCalibriItalic },
//     //     bolditalic: { fileName: 'calibri_bold_italic.ttf', base64: fontCalibriBoldItalicBase64 },
//     // },
// };


// @Injectable({
//     providedIn: 'root'
// })
// export class PdfService {
//     constructor() { }



//     async loadFont(doc: jsPDF): Promise<void> {
//         if (!fontCachePerDoc.has(doc)) {
//             fontCachePerDoc.set(doc, new Set());
//         }

//         const cachedFonts = fontCachePerDoc.get(doc)!;

//         for (const fontName in fontMap) {
//             const styles = fontMap[fontName];
//             for (const fontStyle in styles) {
//                 const cacheKey = `${fontName}-${fontStyle}`;

//                 if (cachedFonts.has(cacheKey)) {
//                     // console.log(`Font ${cacheKey} đã có trong doc.`);
//                     continue;
//                 }

//                 const fontData = styles[fontStyle];
//                 if (!fontData) {
//                     // console.warn(`Font ${cacheKey} không tìm thấy trong fontMap.`);
//                     continue;
//                 }

//                 doc.addFileToVFS(fontData.fileName, fontData.base64);
//                 doc.addFont(fontData.fileName, fontName, fontStyle);
//                 cachedFonts.add(cacheKey);
//             }
//         }
//     }


//     // Hàm set font với cache
//     async setFont(doc: jsPDF, fontName: string, fontStyle: string = 'normal'): Promise<void> {
//         const cacheKey = `${fontName}-${fontStyle}`;

//         if (!fontCache[cacheKey]) {
//             await this.loadFont(doc);
//         }

//         doc.setFont(fontName, fontStyle);
//     }

//     // Hàm tối ưu để set nhiều font styles
//     async setFontStyles(doc: jsPDF, fontName: string): Promise<void> {
//         const styles = ['normal', 'bold', 'italic', 'bolditalic'];

//         for (const style of styles) {
//             await this.setFont(doc, fontName, style);
//         }
//     }
// }

// // Hàm tối ưu để set fonts cho PDF
// export async function setFontsToPDF(doc: jsPDF): Promise<void> {
//     const pdfService = new PdfService();

//     try {
//         // Set Times New Roman
//         await pdfService.setFontStyles(doc, "Times New Roman");

//         // Set Arial
//         // await pdfService.setFontStyles(doc, "Arial");

//         // // Set Garamond
//         // await pdfService.setFontStyles(doc, "Garamond");

//         // // Set Calibri
//         // await pdfService.setFontStyles(doc, "Calibri");

//         // await pdfService.setFontStyles(doc, "Lucida Sans");
//     } catch (error) {
//         console.error('Error setting fonts:', error);
//         // Fallback to default font
//         doc.setFont('helvetica', 'normal');
//         doc.setFontSize(10);
//     }
// }

// // Hàm tối ưu để add fonts vào PDF
// export async function addFontsToPDF(doc: jsPDF): Promise<void> {
//     const pdfService = new PdfService();

//     try {
//         await pdfService.loadFont(doc);
//     } catch (error) {
//         console.error('Error adding fonts:', error);
//     }
// }
