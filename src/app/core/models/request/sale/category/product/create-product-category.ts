export interface ProductCateogoryCreate {
    TK: string;
    MA_NHOM: string;
    TEN_NHOM: string;
    CAP: string;
    ParentCode?: string;
    CHI_TIEU?: string;
    VAT88?: string;
    TNCN88?: string;
}


export interface ProductCateogoryUpdate {
    TK: string;
    MA_NHOM: string;
    TEN_NHOM: string;
    CAP: string;
    ID: string
    ParentCode?: string;
    CHI_TIEU?: string;
    VAT88?: string;
    TNCN88?: string;
}

export interface ProductCategoryUpdateReq {
    req: ProductCateogoryUpdate,
    onSuccess: (errorMessage: any) => void
}

export interface ProductCategoryDeleteReq {
    categoryIds: any,
    onSuccess: (errorMessage: any) => void,
    onError: (errorMessage: any) => void,
}


export interface ProductCategoryReq {
    req: ProductCateogoryCreate,
    onSuccess: (errorMessage: any) => void
}