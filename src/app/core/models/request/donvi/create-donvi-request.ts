export interface CreateDonviRequest {
    Id: number;
    Ten_dv: string;
    Ma_so: string;
    Nam_tc: number;
    NguoiNopThue: string;
    DiaChi: string;
    TP: string;
    HTGS: number;
    Giamdoc: string;
    QHuyen: string;
    City: string;
    Tel: string;
    Email: string;
    NGAYBD: string;
    NguoiKyBaoCao: string;
    Website: string;
    MaCoQuanThueQL: string;
    TenCoQuanThueQL: string;
}

export interface UpdateDonviRequest {
    Id: number;
    Ten_dv: string;
    Ma_so: string;
    Nam_tc: number;
    NguoiNopThue?: string;
    DiaChi: string;
    TP?: string;
    HTGS?: number;
    Giamdoc?: string;
    QHuyen: string;
    City: string;
    Tel: string;
    Email: string;
    NGAYBD?: string;
    NguoiKyBaoCao: string;
    Website: string;
    MaCoQuanThueQL: string;
    TenCoQuanThueQL: string;
}

export interface UpdateDaiDienRequest {
    TEN_DAIDIEN_PL: string;
    TEL_DAIDIEN_PL: string;
    CCCD_DAIDIEN_PL: string;
    HOCHIEU_DAIDIEN_PL: string;
    QUOCTICH_DAIDIEN_PL?: string;
    NGAYSINH_DAIDIEN_PL: string;
    SEX_DAIDIEN_PL?: string;
    TK_QRCODE?: string;
    NH_QRCODE?: string;
    TEN_TK_QRCODE: string;
    
}

export interface DonviUpdateReq {
    req: UpdateDonviRequest,
    onSuccess: (errorMessage: any) => void
}
export interface DaiDienUpdateReq {
    req: UpdateDaiDienRequest,
    onSuccess: (errorMessage: any) => void
}