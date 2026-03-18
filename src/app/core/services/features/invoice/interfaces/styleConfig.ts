export interface InvoiceConfig {
    userInvoiceTemplateId?: string;
    elementId: string;
    elementType: string;
    originalContent: string;
    updatedTitle: string;
    dataTarget: string;
    display: string;
    htmlType: string;
    sectionArea: string;
    isHidden: boolean | null;
    isLabel: boolean | null;
    grouped: string;
    fontFamily: string;
    fontSize: string;
    fontColor: string;
    fontStyle: string;
    fontWeight: string;
    textDecoration: string;
}

export interface InvoiceStyleConfig {
    userInvoiceTemplateId: string;
    elementId: string;
    width: string;
    height: string;
    topStyle: string;
    leftStyle: string;
    opacity: string;
    dataTarget: string;
    display: string;
    htmlType: string;
    isHidden: boolean | null;
}