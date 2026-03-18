export interface PaginatedResult<T> {
    PageNumber: number;
    PageSize: number;
    TotalRecords: number;
    Data: T[];
    SumFilterdData?:any;
  }
  