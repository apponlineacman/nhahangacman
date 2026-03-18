export interface CreateBillRequest {
    name: string;
    content: string;
    type: string;
    userId: number;
    pageSize: string;
    // BankInfo?: BankInfo;
    BankCode:string;
    BankBin:string;
    Stk?:string;
    LogoBase64?:string;
    LogoQrcodeBase64?:string;
}

export interface SetDefaultBillRequest {
    Type: string;
    BillId: string;
}
export interface CreatePrintBillPdf {
    HtmlContent: any;
}


export interface QrcodeRequest {
    BankCode: string;
    BankBin: string;
    BankAccountNumber: string;
    TotalAmount: number;
    Description: string;
    LogoBase64:string;
}

export type DeleteBillRequest = {
    billIds: string[],
    onSuccess?: () => void,
    onError?: (err: any) => void
};

interface BankInfo {
    id: string;
    name: string;
    code: string;
    bin: string;
    shortName: string;
    logo: string;
    transferSupported: number;
    lookupSupported: number;
    support: number;
    isTransfer: boolean;
    swift_code: string;
}