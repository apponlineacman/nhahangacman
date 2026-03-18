import { ComponentStore } from '@ngrx/component-store';

import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

import { Observable, switchMap } from 'rxjs';

import { tapResponse } from '@ngrx/operators';
import { ApiResponse } from '../models/api-response';
import { KeyGaimService } from '../services/api/keygaim.service';
import { KeygaimModel } from '../models/response/keygaim/keygaim-response';
import { getKeyStorage } from '@shared/utils/utils';
import { CusStorageManager } from '../services/storage.service';
declare var $: any;

interface KeyGaState {
    FormatSoluong: string;
    FormatTien: string;
    FormatGia: string;
}
interface SuDungMa {
    SuDungMa: string;
}
interface MauKiHieu {
    SHOP_MAUSO: string;
    SHOP_KIHIEU: string;
}
interface SuDungMTT {
    SuDungMTT: string;
}
interface PHIENBAN {
    Phienban: string;
}
interface HTKK {
    HTKK: string;
}
interface ThueSuat {
    TSHD: string;
}
interface QRCodeInfo {
    TK_QRCODE: string;
    NH_QRCODE: string;
    TEN_TK_QRCODE: string;
}
interface KhachLeDefault {
    KHACH_LE: string;
}
interface DVT_QD {
    DVT_QD: string;
}
interface TON_KHO {
    isTonKho: boolean;
}
interface SUDUNG_INTRUST {
    isSudung: boolean;
}
interface HSM_MOBI {
    isSudung: boolean;
}
interface InfoDaidien {
    TEN_DAIDIEN_PL: string;
    TEL_DAIDIEN_PL: string;
    CCCD_DAIDIEN_PL: string;
    HOCHIEU_DAIDIEN_PL: string;
    QUOCTICH_DAIDIEN_PL: string;
    NGAYSINH_DAIDIEN_PL: string;
    SEX_DAIDIEN_PL: string;
    TK_QRCODE: string;
    NH_QRCODE: string;
    TEN_TK_QRCODE: string;
}
export interface KeygaimState {
    format5111: any,
    sudungma: any,
    sudungmtt: any;
    mauKiHieu: any;
    phienban: any;
    ttu: any;
    htkk: any;
    tsHd: any;
    qrcodeInfo: any;
    isDefaultKhachLe: any;
    isDvtQd: any;
    isTonKho: any;
    isSudungIntrust: any;
    isSudungHsm: any;
    infoRepresent: any;
}

@Injectable({ providedIn: 'root' })
export class KeygaimStore extends ComponentStore<KeygaimState> {
    constructor(
        private router: Router,
        private keygaimService: KeyGaimService,
    ) {

        super(<KeygaimState><unknown>{
            format5111: null
        });


    }

    readonly format5111$ = this.select((state) => state.format5111);
    readonly suDungMa$ = this.select((state) => state.sudungma);
    readonly sudungMtt$ = this.select((state) => state.sudungmtt);
    readonly phienban$ = this.select((state) => state.phienban);
    readonly mauKiHieu$ = this.select((state) => state.mauKiHieu);
    readonly htkk$ = this.select((state) => state.htkk);
    readonly ttu$ = this.select((state) => state.ttu);
    readonly tsHd$ = this.select((state) => state.tsHd);
    readonly qrcodeInfo$ = this.select((state) => state.qrcodeInfo);
    readonly khachLeInfo$ = this.select((state) => state.isDefaultKhachLe);
    readonly dvtQd$ = this.select((state) => state.isDvtQd);
    readonly tonKho$ = this.select((state) => state.isTonKho);
    readonly sudungIntrust$ = this.select((state) => state.isSudungIntrust);
    readonly sudungHsm$ = this.select((state) => state.isSudungHsm);
    readonly inforRepresent$ = this.select((state) => state.infoRepresent);


    readonly dataKeygaimVm$ = this.select(
        this.format5111$,
        this.suDungMa$,
        this.sudungMtt$,
        this.phienban$,
        this.htkk$,
        this.mauKiHieu$,
        this.ttu$,
        this.tsHd$,
        this.qrcodeInfo$,
        this.khachLeInfo$,
        this.dvtQd$,
        this.tonKho$,
        this.sudungIntrust$,
        this.inforRepresent$,
        this.sudungHsm$,
        (format5111: any, suDungMa: any, sudungMtt: any, phienban: any, htkk: any, mauKiHieu: any, tt: any, tsHd: any, qrcodeInfo: any, khachLeInfo: any, dvtQd: any, tonKho: any, sudungIntrust: any, inforRepresent: any, sudungHsm: any) => ({
            format5111,
            suDungMa,
            sudungMtt,
            phienban,
            htkk,
            mauKiHieu,
            tt,
            tsHd,
            qrcodeInfo,
            khachLeInfo,
            dvtQd,
            tonKho,
            sudungIntrust,
            inforRepresent,
            sudungHsm
        })
    );

    readonly setStates = this.updater((state, { key, value }: { key: string, value: string | undefined }) => {
        return { ...state, [key]: value };
    });

    readonly getConfigFormat5111 = this.effect((param$: Observable<string>) => param$.pipe(
        switchMap((param) => this.keygaimService.getConfig(param).pipe(
            tapResponse((response: ApiResponse<KeygaimModel[]>) => {
                var obj: KeyGaState = {
                    FormatGia: '',
                    FormatTien: '',
                    FormatSoluong: '',
                }

                for (let i = 0; i < response.Data.length; i++) {
                    var item = response.Data[i];
                    if (item.XXX == "FORMATSOLG5111") {
                        obj.FormatSoluong = item.YYY;
                    } else if (item.XXX == "FORMATGIA5111") {
                        obj.FormatGia = item.YYY;
                    } else if (item.XXX == "FORMATTTIEN5111") {
                        obj.FormatTien = item.YYY;
                    }
                }
                this.patchState({ format5111: obj });
            }, error => {
                // console.log(error);
            })
        ))
    ));

    readonly getConfigMtt = this.effect((param$: Observable<string>) => param$.pipe(
        switchMap((param) => this.keygaimService.getConfig(param).pipe(
            tapResponse((response: ApiResponse<KeygaimModel[]>) => {
                // var obj: SuDungMTT = {
                //  SuDungMTT: ''
                // }

                // obj.SuDungMTT = response.Data[0].YYY;
                CusStorageManager.saveToSessionStorage("isUsedMTT", response?.Data[0].YYY);

                this.patchState({ sudungmtt: response.Data[0].YYY });
            }, error => {
                // console.log(error);
            })
        ))
    ));


    readonly getSudungIntrust = this.effect((param$: Observable<string>) => param$.pipe(
        switchMap((param) => this.keygaimService.getConfig(param).pipe(
            tapResponse((response: ApiResponse<KeygaimModel[]>) => {
                var sudung: SUDUNG_INTRUST = {
                    isSudung: false
                }
                if (response.Data[0].YYY != null && response.Data[0].YYY != "") {
                    sudung.isSudung = true;
                }

                this.patchState({ isSudungIntrust: sudung });
            }, error => {
                // console.log(error);
            })
        ))
    ));

    readonly getSudungHsmMobi = this.effect((param$: Observable<string>) => param$.pipe(
        switchMap((param) => this.keygaimService.getConfig(param).pipe(
            tapResponse((response: ApiResponse<KeygaimModel[]>) => {
                var sudung: HSM_MOBI = {
                    isSudung: false
                }
                if (response.Data[0].YYY != null && response.Data[0].YYY != "") {
                    sudung.isSudung = true;
                }
                
                this.patchState({ isSudungHsm: sudung });
            }, error => {
                // console.log(error);
            })
        ))
    ));

    readonly getConfigSuDung = this.effect((param$: Observable<string>) => param$.pipe(
        switchMap((param) => this.keygaimService.getConfig(param).pipe(
            tapResponse((response: ApiResponse<KeygaimModel[]>) => {
                var suDungMa: SuDungMa = {
                    SuDungMa: ''
                }

                for (let i = 0; i < response.Data.length; i++) {
                    var item = response.Data[i];
                    if (item.XXX == "SUDUNGMANHOM") {
                        suDungMa.SuDungMa = item.YYY;
                    }
                }
                this.patchState({ sudungma: suDungMa });
            }, error => {
                // console.log(error);
            })
        ))
    ));

    readonly getConfigMauKyHieu = this.effect((param$: Observable<string>) => param$.pipe(
        switchMap((param) => this.keygaimService.getConfig(param).pipe(
            tapResponse((response: ApiResponse<KeygaimModel[]>) => {
                var mauKiHieu: MauKiHieu = {
                    SHOP_KIHIEU: '',
                    SHOP_MAUSO: ''
                }

                for (let i = 0; i < response.Data.length; i++) {
                    var item = response.Data[i];
                    if (item.XXX == "SHOP_MAUSO") {
                        mauKiHieu.SHOP_MAUSO = item.YYY;
                    } else if (item.XXX == "SHOP_KIHIEU") {
                        mauKiHieu.SHOP_KIHIEU = item.YYY;
                    }
                }
                var mau = getKeyStorage()?.mauHd;
                var kyHieu = getKeyStorage()?.kyHieuHd;
                CusStorageManager.saveToLocalStorage(`${mau}`, mauKiHieu.SHOP_MAUSO);
                CusStorageManager.saveToLocalStorage(`${kyHieu}`, mauKiHieu.SHOP_KIHIEU);

                this.patchState({ mauKiHieu: mauKiHieu });
            }, error => {
                // console.log(error);
            })
        ))
    ));

    readonly getConfigPhienBan = this.effect((param$: Observable<string>) => param$.pipe(
        switchMap((param) => this.keygaimService.getConfig(param).pipe(
            tapResponse((response: ApiResponse<KeygaimModel[]>) => {

                var version: PHIENBAN = {
                    Phienban: ''
                }
                //phải xử lý động lấy userId 
                this.patchState({ phienban: response.Data[0].YYY == '133' ? '5111' : (response.Data[0].YYY == '88' ? '512' : ''), ttu: response.Data[0].YYY });
            }, error => {
                // console.log(error);
            })
        ))
    ));

    readonly getConfigHTKK = this.effect((param$: Observable<string>) => param$.pipe(
        switchMap((param) => this.keygaimService.getConfig(param).pipe(
            tapResponse((response: ApiResponse<KeygaimModel[]>) => {
                var value = "";
                var version: HTKK = {
                    HTKK: ''
                }

                if (response.Data.length > 0) {
                    value = response.Data[0].YYY;
                } else {
                    value = "0";
                }
                version.HTKK = value;

                this.patchState({ htkk: version });
            }, error => {
                // console.log(error);
            })
        ))
    ));

    readonly getConfigThueSuatTkDthu = this.effect((param$: Observable<string>) => param$.pipe(
        switchMap((param) => this.keygaimService.getConfig(param).pipe(
            tapResponse((response: ApiResponse<KeygaimModel[]>) => {
                var value = "";
                var ts: ThueSuat = {
                    TSHD: ''
                }

                if (response.Data.length > 0) {
                    value = response.Data[0].YYY;
                } else {
                    value = "0";
                }
                ts.TSHD = value;
                this.patchState({ tsHd: ts });
            }, error => {
                // console.log(error);
            })
        ))
    ));
    readonly getConfigDefaultKhachLe = this.effect((param$: Observable<string>) => param$.pipe(
        switchMap((param) => this.keygaimService.getConfig(param).pipe(
            tapResponse((response: ApiResponse<KeygaimModel[]>) => {
                var value = "";
                var khachLe: KhachLeDefault = {
                    KHACH_LE: ''
                }

                if (response.Data.length > 0) {
                    value = response.Data[0].YYY;
                } else {
                    value = "0";
                }

                khachLe.KHACH_LE = value;

                this.patchState({ isDefaultKhachLe: khachLe });
            }, error => {
                // console.log(error);
            })
        ))
    ));

    readonly getConfigQrcodeInfo = this.effect((param$: Observable<string>) => param$.pipe(
        switchMap((param) => this.keygaimService.getConfig(param).pipe(
            tapResponse((response: ApiResponse<KeygaimModel[]>) => {
                var qrcodeInfo: QRCodeInfo = {
                    TK_QRCODE: '',
                    NH_QRCODE: '',
                    TEN_TK_QRCODE: ''
                }

                for (let i = 0; i < response.Data.length; i++) {
                    var item = response.Data[i];
                    if (item.XXX == "TK_QRCODE") {
                        qrcodeInfo.TK_QRCODE = item.YYY;
                    } else if (item.XXX == "NH_QRCODE") {
                        qrcodeInfo.NH_QRCODE = item.YYY;
                    } else if (item.XXX == "TEN_TK_QRCODE") {
                        qrcodeInfo.TEN_TK_QRCODE = item.YYY;
                    }
                }

                this.patchState({ qrcodeInfo: qrcodeInfo });
            }, error => {
                // console.log(error);
            })
        ))
    ));


    readonly getConfigDvtQd = this.effect((param$: Observable<string>) => param$.pipe(
        switchMap((param) => this.keygaimService.getConfig(param).pipe(
            tapResponse((response: ApiResponse<KeygaimModel[]>) => {
                var value = "";
                var dvtqd: DVT_QD = {
                    DVT_QD: ''
                }

                if (response.Data.length > 0) {
                    value = response.Data[0].YYY;
                } else {
                    value = "0";
                }

                dvtqd.DVT_QD = value;
                
                CusStorageManager.saveToSessionStorage("isQd", response?.Data[0].YYY);

                this.patchState({ isDvtQd: dvtqd });
            }, error => {
                // console.log(error);
            })
        ))
    ));

    readonly getConfigTonKho = this.effect((param$: Observable<string>) => param$.pipe(
        switchMap((param) => this.keygaimService.getConfig(param).pipe(
            tapResponse((response: ApiResponse<any>) => {
                var value = false;
                var tonKho: TON_KHO = {
                    isTonKho: false
                }

                if (response.Data != null && response.Data != undefined) {
                    value = response.Data[0].YYY;
                } else {
                    value = false;
                }

                tonKho.isTonKho = value;

                this.patchState({ isTonKho: tonKho });
            }, error => {
                // console.log(error);
            })
        ))
    ));

    readonly updateInfor = this.effect((param$: Observable<any>) => param$.pipe(
        switchMap((param) => this.keygaimService.updateInfo(param.req).pipe(
            tapResponse((response: ApiResponse<any>) => {
                if (response.StatusCode == 200) {
                    const msg: any[] = [{ severity: 'success', detail: 'Cập nhật thành công' }];

                    param.onSuccess(msg);
                }
            }, error => {
                // console.log(error);
            })
        ))
    ));

    readonly getInforRepresent = this.effect((param$: Observable<string>) => param$.pipe(
        switchMap((param) => this.keygaimService.getConfig(param).pipe(
            tapResponse((response: ApiResponse<any>) => {
                var data: InfoDaidien = {
                    TEN_DAIDIEN_PL: "",
                    TEL_DAIDIEN_PL: "",
                    CCCD_DAIDIEN_PL: "",
                    HOCHIEU_DAIDIEN_PL: "",
                    QUOCTICH_DAIDIEN_PL: "",
                    NGAYSINH_DAIDIEN_PL: "",
                    SEX_DAIDIEN_PL: "",
                    TK_QRCODE: "",
                    NH_QRCODE: "",
                    TEN_TK_QRCODE: "",
                }

                if (response.Data != null && response.Data != undefined) {
                    for (let i = 0; i < response.Data.length; i++) {
                        const element = response.Data[i];

                        if (element.XXX == 'TEN_DAIDIEN_PL') {
                            data.TEN_DAIDIEN_PL = element.YYY;
                        } else if (element.XXX == 'TEL_DAIDIEN_PL') {
                            data.TEL_DAIDIEN_PL = element.YYY;
                        } else if (element.XXX == "CCCD_DAIDIEN_PL") {
                            data.CCCD_DAIDIEN_PL = element.YYY;
                        } else if (element.XXX == "HOCHIEU_DAIDIEN_PL") {
                            data.HOCHIEU_DAIDIEN_PL = element.YYY;
                        } else if (element.XXX == "QUOCTICH_DAIDIEN_PL") {
                            data.QUOCTICH_DAIDIEN_PL = element.YYY;
                        } else if (element.XXX == "NGAYSINH_DAIDIEN_PL") {
                            data.NGAYSINH_DAIDIEN_PL = element.YYY;
                        } else if (element.XXX == "SEX_DAIDIEN_PL") {
                            data.SEX_DAIDIEN_PL = element.YYY;
                        } else if (element.XXX == "TK_QRCODE") {
                            data.TK_QRCODE = element.YYY;
                        } else if (element.XXX == "NH_QRCODE") {
                            data.NH_QRCODE = element.YYY;
                        } else if (element.XXX == "TEN_TK_QRCODE") {
                            data.TEN_TK_QRCODE = element.YYY;
                        }
                    }

                }

                this.patchState({ infoRepresent: data });
            }, error => {
                // console.log(error);
            })
        ))
    ));

}
