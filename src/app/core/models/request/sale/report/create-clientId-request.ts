import { QueryParam } from "app/core/models/query-param";

export interface CreateClientIdRequest {
    timeStamp: number;
}

export interface SearchDataReportRequest extends QueryParam {
    StartDate: string;
    EndDate: string;
    EmployeeIds: string[];
    MethodPay: string;
    CustomerKey:string;
    CareAbout:string;

    ProductCode?:string;
}

export interface PaginationSearchDataReportRequest extends QueryParam {
  
}



export interface ClientSession {
  Report: string;
  ParameterValues: ParameterValues;
}


export interface ReportDocument {
  DocumentId?: string;
  InstanceId?: string;
  Format?: string;
  ActionId?: string;
  CurrentActionId?: string;
  BaseDocumentId?: string;
  DeviceInfo?: DeviceInfo;
  UseCache?: boolean;
  PageHtml?: { [key: number]: string };  
  OpenedActionIds?: string[];            
  DocumentReady?: boolean;
  PageCount?: number;
}

export interface DeviceInfo {
  ContentOnly?: boolean;
  UseSVG?: boolean;
  BasePath?: string;
  ImmediatePrint?:boolean;
}

export interface ParameterValues {
  Pagination:string;
  Filter: string;
  ViewType: string;
  Time: string;
  IsFormatTz?: boolean; // dấu ? vì nullable (bool?) trong C#
}