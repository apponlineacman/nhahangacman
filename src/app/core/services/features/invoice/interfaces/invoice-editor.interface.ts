import { OutputAccordion } from "../../../../../features/invoice/components/accordion/accordion";
import { InvoiceDetailResponse } from "../../../../models/response/invoice/invoice-detail-response copy";
import { IInvoiceCore } from "../core/invoice-core.interface";

export interface IInvoiceEditor {
    //init invoice core
    initInvoice(): IInvoiceCore;

    //in
    print(invoiceId:string): void;
    //lưu file
    saveFile(): void;

    // nhãn
    deleteLabel(dataId: string): void;
    addLabel(): void;
    changLabel(e: any, k?: any): void;

    // style editor fontsize , underline, italic
    addStyle(data: any, dataTool: string): void;

    //change color bg,frame,text
    changeColorBg(): void;
    changeColorFrame(): void;
    changeColorText(): void;

    //hidden international language
    changeLanguage(isChecked: boolean): void;

    //checkbox
    toggleHidden(item: any, isCheck: any, e?: any): void;

    //format currency
    formatCurrency(value: string): void;

    //active layout
    activeSection(option: OutputAccordion): void;
    processEventEditorTitle(option: OutputAccordion): void;
    processEventEditorContent(option: OutputAccordion): void;

    //destroy
    destroy(): void;

    //groupitem
    groupItem(selectedIds: Set<number>, option: string, groupedReorderId?: string, groupedDefaultId?: string): void;
    load(response: InvoiceDetailResponse): void;
    // getIdhidden(): any;
    // loadAutoHiddenLabel(idsHidden: any, isCheck: boolean): void;

}


export class Pagination {
    pageSize?: number;
    pageNumber?: number;
    total?: number;
    totalPage?: number
}
export class InvoiceObject {
    categoryId?: number;
    id?: number;
    xmlUrl?: string;
    xslUrl?: string;
    name?: string;
    imageUrl?: string;
}
export class InvoiceCategory {
    id?: number;
    name?: string;
}
export class Frame {
    id?: number;
    name?: string;
    url?: string;
    type?: string;

}
export class Background {
    id?: number;
    name?: string;
    url?: string
}
export class GroupSelected {
    main?: any;
    title?: any;
    content?: any;
}