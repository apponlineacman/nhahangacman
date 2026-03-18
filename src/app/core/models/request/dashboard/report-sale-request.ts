export interface ReportSaleRequest {
    Format: string;
    IsDashboard: boolean;
    ViewType:string;
    Filter: string;
    Type?:string;
}
export interface FilterSale {
  TimeRange: string;
  timeStamp: string; 
  TimeType: string;
  Language: string;
  WarehouseIds: any; 
}