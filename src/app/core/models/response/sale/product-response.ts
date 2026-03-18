import { CategoryResponse } from "./category-response";

export interface Category {
  TK: string;
  MA_NHOM: string;
  TEN_NHOM: string;
  CAP: number;
  ID: number;
  MA_SOSANH: string | null;
  CHIET_KHAU: number | null;
  FILE_SIZE: number | null;
  CHK_UPLOAD: boolean | null;
  FILE_ATTACH: string | null;
  CAP_MA: string | null;
  CHK_ALL: boolean | null;
  TT_THE: string | null;
  CHI_TIEU: string | null;
  VAT88: number;
  TNCN88: number;
}

export interface ProductResponse {
  NHOM: string;
  MA_VT: string;
  TEN_VT: string;
  DV_TINH: string;
  DON_GIA: number;
  TON_DK: number;
  THANH_TIEN: number;
  LOAI_CKHAU: string | null;
  TILE_GGIA: number | null;
  TIEN_GIAMGIA: number | null;
  NAMTC: number;
  GHICHU: string | null;
  HANGHOA_DICHVU: boolean | null;
  TIEN_GIAMTHUE: number | null;
  NOT_THUE20:boolean | null;
  ID: number;
  Category: Category;
  SO_LUONG_QD:string;
  DVT_QUYDOI: boolean;
  TILE_QUYDOI:string;
  PHEP_TINH:string;
  TEN_DV_TINH_QD:string;
  DMDVTinhs:any;
}
export interface ProductOrderResponse {
  NHOM: string;
  MA_VT: string;
  TEN_VT: string;
  DV_TINH: string;
  DON_GIA: number;
  TON_DK: number;
  THANH_TIEN: number;
  LOAI_CKHAU: string | null;
  TILE_GGIA: number | null;
  TIEN_GIAMGIA: number | null;
  NAMTC: number;
  GHICHU: string | null;
  HANGHOA_DICHVUSP: boolean | null;
  TIEN_GIAMTHUE: number | null;
  NOT_THUE20:boolean | null;
  ID: number;
  Category: Category;
  SO_LUONG_QD:string;
  DVT_QUYDOI: boolean;
  TILE_QUYDOI:string;
  PHEP_TINH:string;
  TEN_DV_TINH_QD:string;
  DMDVTinhs:any;
}