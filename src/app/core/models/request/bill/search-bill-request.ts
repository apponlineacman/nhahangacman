import { QueryParam } from "../../query-param";

export interface SearchBillRequest extends QueryParam{
    type:string
    userId?:number
}