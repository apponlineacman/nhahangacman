import { InvoiceDefaultResponse } from "./invoice-default-response";



export interface InvoiceResponse {
    Id: string;
    UserId: number;
    invoiceTemplateId: string;
    year: number;
    loaiHoaDon: string;
    templateName: string;
    isActive?: boolean | null;
    kyHieu: string;
    loaiApDung: string;
    mau: string;
    logoUrl: string;
    frameUrl: string;
    backgroundUrl: string;
    customConfig: string;
    InvoiceTemplate: InvoiceDefaultResponse;
    image: string;
    createdAt?: Date | null;
    updatedAt?: Date | null;
    createdBy: string;
    updatedBy: string;
    deletedAt?: Date | null;
    formatNumber: string;
}


