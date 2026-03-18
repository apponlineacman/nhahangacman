
export interface ProductCreate {
    NHOM:string;
    MA_VT:string;
    TEN_VT:string;
    DV_TINH:string;
    DON_GIA:number;
    GHICHU:string;
    THUE_VAT:string;
    IS_DICHVU:boolean;
    NOT_THUE20:boolean;
}

export interface ProductUpdate {
    ID:string;
    NHOM:string;
    MA_VT:string;
    TEN_VT:string;
    DV_TINH:string;
    DON_GIA:number;
    GHICHU:string;
    THUE_VAT:string;
    IS_DICHVU:boolean;
    NOT_THUE20:boolean;
}

export type DeleteProductEffectParams = {
    year:number,
    productIds: number[],
    onSuccess?: () => void,
    onError?: (err: any) => void
};

export interface ProductCreateReq {
    req: ProductCreate,
    onSuccess: (errorMessage: any) => void
}

export interface ProductUpdateReq {
    req: ProductUpdate,
    onSuccess: (errorMessage: any) => void
}