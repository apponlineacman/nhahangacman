import { ClientSession, CreateClientIdRequest, ReportDocument, SearchDataReportRequest } from "./create-clientId-request";

export interface ReportAllRequest {
    clientIdRequest:CreateClientIdRequest;
    countReport: SearchDataReportRequest;
    parameterRequest:ClientSession;
    instanceRequest:ClientSession;
    documentRequest:ReportDocument;
    page:number;
}
