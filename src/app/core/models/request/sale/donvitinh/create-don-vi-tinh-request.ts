import { QueryParam } from "app/core/models/query-param";


export interface SearchDonViTinhRequest extends QueryParam {
    Type: string;
}

export interface DonViTinhResponse {
    ID: number;
    TEN_QUYDOI: string;
    TEN: string;
    LOAI: string;
    HESO: number;
    MA_DT: string;
    PHEP_TINH: string;
    DV_GOC: boolean;
    DON_GIA: number;
    DON_GIA_KHO: number;
    GHI_CHU: string;
}
