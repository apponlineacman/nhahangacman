import { CustomerResponse } from "./customer-response";
import { OrderDetailResponse } from "./order-detail-response";
import { ProductOrderResponse, ProductResponse } from "./product-response";

// export interface OrderResponse{
//     orderId: string,
//     mau:string,
//     kyHieu:string,
//     so:string,
//     customer?:Customer,
//     accountId?:string,
//     customerId?:string,
//     status?:string,
//     orderDate?:string,
//     totalAmount?:string,
//     createdAt?:Date,
//     updatedAt?:Date
// }
export interface OrderResponse {
  SHOP_ID: string;
  NAM_TC?: number;
  THANG?: number;
  NGAY?: Date;
  MAUFULLHD: string;
  KYHIEU_HD: string;
  SO_HD: string;
  TIEN_HANG?: number;
  TIEN_MAT?: number;
  TIEN_GGIA?: number;
  CHIET_KHAU?: number;
  TILE_CKHAU?: number;
  THUE_VAT?: number;
  TILE_VAT?: number;
  TONG_TIEN?: number;
  TIEN_DATCOC?: number;
  USER_NAME: string;
  TK_TM: string;
  TRANGTHAI_HD: number;
  TEN_VT:string;
  DIA_CHI:string;
  TIEN_CARD?: number;
  TIEN_CNO?: number;
  MST: string;
  SO_CCCD: string;
  EMAIL: string;
  DAI_DIEN: string;

  GHI_CHU:string;
  SO_DONHANG:string;
  GIAM_VAT?:boolean;
  ID_REC:string;

  SOHD_THAYTHE:string;
  KIHIEU_THAYTHE:string;
  MAUHD_THAYTHE:string;
  NGAYHD_THAYTHE:Date;

  Products:ProductOrderResponse[];
  Customer:CustomerResponse;
  // user: UserResponse;
}
