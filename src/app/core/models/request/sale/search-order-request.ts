import { QueryParam } from "../../query-param";

export interface SearchOrderRequest extends QueryParam {
    fromDate: string;
    toDate: string;
    year: number;
    month: number;
    OrderStatus: string;
    accountId: string;
    FilterByType: string;

    isTemp?: boolean;
    IsProductAndCustomer: boolean;
    IsMobileScreen?:boolean;
    IsCreateModule?:boolean;
}

export interface SearchOrderTempRequest extends QueryParam {
    req: SearchOrderRequest;
    callBack(data:any): void;
}
export interface SearchOrderExcelRequest {
    req: SearchOrderRequest;
    callBack:(data:any,totalRecord:any)=>void;
}