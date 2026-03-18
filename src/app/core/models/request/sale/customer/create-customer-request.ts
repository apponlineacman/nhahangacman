export interface CreateCustomerRequest {
    NHOM: string;
    MA_VT: string;
    TEN_VT: string;
    MST: string;
    CCCD: string;
    TEL: string;
    DIACHI: string;
    EMAIL: string;
    MDVQHNSach: string;
    LIENHE:string;
    ID_USER?:string;
}

export interface UpdateCustomerRequest {
    ID:string
    NHOM: string;
    MA_VT: string;
    TEN_VT: string;
    MST: string;
    CCCD: string;
    TEL: string;
    DIACHI: string;
    EMAIL: string;
    MDVQHNSach: string;
    LIENHE:string;
    ID_USER?:string;

}


export interface CreateCustomerReq { 
   req:CreateCustomerRequest,
   onSuccess:(errorMessage:any) => void
}

export interface UpdateCustomerReq { 
   req:UpdateCustomerRequest,
   onSuccess:(errorMessage:any) => void
}
export type DeleteCustomerReq = {
    customerIds: number[],
    onSuccess?: () => void,
    onError?: (err: any) => void
};
