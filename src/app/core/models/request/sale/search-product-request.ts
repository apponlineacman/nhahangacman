import { QueryParam } from "../../query-param";

export interface SearchProductRequest extends QueryParam {
    fromPrice: string;
    toPrice: string;
    categoryId: string;
    FilterByType?: string;
    GroupCode?: string;
    Year?: number;
    IsGetQd?:boolean;
    IsSortById?:boolean;
}

export interface GetSLRequest {
    maVt:string;
    product:any;
    sl:any;
    currentQuantity?:any;
    isqd:boolean;
    error(tonKho:any) : void;
    success(tonKho:any) : void;
}