// export interface OrderDetailResponse {
//     // userInvoice:InvoiceResponse,
// }

import { ProductResponse } from "./product-response";


export interface OrderDetailResponse {
    orderDetailId: number;
    orderId: number;
    DIA_CHI:string;
    TIEN_MAT:string;
    TIEN_CARD:string;
    MST:string;
    SO_CCCD:string;
    productId?: number | null;
    quantity: number;
    unitPrice: number;
    totalPrice?: number | null;
    product: ProductResponse;
    MAUFULLHD:string;
    KYHIEU_HD:string;
  }
  