import { QueryParam } from "app/core/models/query-param";


export interface SearchInvoiceListRequest extends QueryParam {
    Year:number;
    Quarter:string;
    FromDate:string;
    ToDate:string;
    FromMonth:string;
    ToMonth:string;
    Type:string;
    FilterByType?:string;
}

