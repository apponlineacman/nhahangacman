import { CategoryResponse } from "./category-response";

export interface CustomerResponse {
  ID: string
  NHOM: string;
  MA_VT: string;
  TEN_VT: string;
  MST: string;
  CCCD: string;
  TEL: string;
  DIACHI: string;
  EMAIL: string;
  MDVQHNSach: string;
  SO_CMT: string;
  USER_NAME:string;
  LIENHE:string;
  
  category: CategoryResponse;
  typeCustomerId?: number | null;
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
  createdBy: string;
  updatedBy: string;
  deletedAt?: string | Date | null;
}
