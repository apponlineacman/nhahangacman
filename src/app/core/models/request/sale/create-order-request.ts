export interface OrderDetailDTO {
    productId: number;
    quantity: number;
    price: number;
    note: string;
}

export interface CreateOrderRequest {
  UserId: number;
  CustomerId: number;
  Details: OrderDetail[];
  Note: string;
  PTTT: string;
  CK: number;
  TS: string;
  TONGTIEN: number;
  FnType: string;
  IsSaleTwentyPercent: boolean;
  TaxSaleAmount: number;
  InvoiceType: string;
  RootInvoiceId: string;
  BarId: string;
  BanId: number;
  TenKh: string;
  Address: string;
  CCCD: string;
  Email: string;
  Tel: string;
  TenNMua: string;
  DIA_CHI_NHAN: string;
  IsTenDvTrenHoaDon: boolean;
  NGAY_DEN: string;
  GIO_DEN: string;
  GIO_DI: string;
  NGAY_DI: string;
  SO_KHACH: string;
  PhanLoai: string;
  ShopId?: string;
  Pincode?: string;
}

export interface OrderDetail {
  ProductName: string;
  ProductId: number;
  Quantity: number;
  Price: number;
  Note: string;
  TinhChat: number;
  DVT: string;
  TotalPrice: number;
  CHOT: number;
  ORDER_SL: number;
  TRA_LAI: number;
  SalePercent: number;
  NOT_THUE20: boolean;
  DVT_QUYDOI: string;
  TILE_QUYDOI: number;
  PHEP_TINH: string;
  TEN_DV_TINH_QD: string;
  SO_LUONG_QD: number;
}
export interface CreateSignXmlRequest {
    ShopId: string;
    Pincode: string;
}

export interface PrintPdfRequest {
    id: string;
    type: string;
    inchuyendoi: boolean;
    removeInvoice: string;
}

export interface PrintPdfReq {
    req: PrintPdfRequest;
    onSuccess: (errorMessage: any) => void,
    onFail: (errorMessage: any) => void
}

export interface OrderCreate {
    totalPaid: number;
    isPrint: boolean;
    pinCode?:string;
    shop_Id?:string;
}

export interface OrderDelete {
    OrderId: string;
    GHI_CHU: string;
}


// create-order-request.ts — cập nhật OrderCreateReq
export interface OrderCreateReq {
  req: {
    isPrint: boolean;
    totalPaid: number;
    pinCode?: string;
    shop_Id?: string;
  };
  type?: string;       // ← thêm
  isPdf?: boolean;
  isBill?: boolean;
  isSaveTemp?: boolean;
  onSuccess?: (msg: any) => void;
  onFail?: (msg: any) => void;
}

export interface OrderCreateTemp {
    req: OrderCreate,
    isPdf: boolean;
    isBill: boolean;
    isSaveTemp: boolean;
    type: string;
    onSuccess: (errorMessage: any) => void
}

export interface SignOrder {
        StartDate: string,
    EndDate: string;
}

export interface SignOrderRequest {
    req:SignOrder,
    onSuccess: (errorMessage: any) => void,
    onError: (errorMessage: any) => void,
}

