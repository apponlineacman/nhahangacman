export interface CustomerCateogoryCreate {
    TK: string;
    MA_NHOM: string;
    TEN_NHOM: string;
    CAP: string;
    ParentCode?:string;
}


export interface CustomerCateogoryUpdate {
    TK: string;
    MA_NHOM: string;
    TEN_NHOM: string;
    CAP: string;
    ID:string;
    ParentCode?:string;

}

export interface CustomerCategoryUpdateReq {
    req: CustomerCateogoryUpdate,
    onSuccess: (errorMessage: any) => void
}

export interface CustomerCategoryDeleteReq {
    categoryIds: any,
    onSuccess: (errorMessage: any) => void,
    onError: (errorMessage: any) => void,
}


export interface CustomerCategoryReq {
    req: CustomerCateogoryCreate,
    onSuccess: (errorMessage: any) => void
}