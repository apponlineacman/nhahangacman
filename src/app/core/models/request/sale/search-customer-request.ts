import { QueryParam } from "../../query-param";

export interface SearchCustomerRequest extends QueryParam {
    typeCustomerId: string;
    CodeCustomer?: string;
    FilterByType?: string;
    Year?:number;
    ID_USER?:string;
    IsSortById?:boolean;
}
