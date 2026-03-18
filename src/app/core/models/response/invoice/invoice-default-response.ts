import { Type } from "../../type";

export interface InvoiceDefaultResponse {
    ID: string;
    TemplateName: string;
    TemplateUrl: string;
    Image: string;
    XmlTemplate: string;
    type: Type;
    createdAt?: Date | null;
    updatedAt?: Date | null;
    createdBy: string;
    updatedBy: string;
    deletedAt?: Date | null;
}
