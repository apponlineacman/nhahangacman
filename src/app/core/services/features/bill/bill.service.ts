import { DestroyRef, Inject, inject, Injectable } from '@angular/core';
import { environment } from 'environments/enviroment';
import { CusStorageManager } from '../../storage.service';
import { RenderPreviewUtils } from 'app/features/bill/helper';
import { OrderStore } from 'app/core/stores/sale.store';
import { CreateOrderStore } from 'app/core/stores/create-order.store';
import { UtilService } from '../../util.service';
import { Router } from '@angular/router';
import { formatDateYYYYmmDD, getKeyStorage, openPdf, removeBeforeZero } from '@shared/utils/utils';
import { UnitStore } from 'app/core/stores/unit.store';
import moment from 'moment';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { BillService } from '../../api/bill.service';
import { CreatePrintBillPdf, QrcodeRequest } from 'app/core/models/request/bill/create-bill-request';
import { filter, firstValueFrom, lastValueFrom, take } from 'rxjs';
import { UnitService } from '../../api/unit.service';
import { AuthService } from '../../api/auth.service';
import { defaultBankInfor } from 'app/core/constant/constant';
import { LoadingService } from '../../loading.service';

declare var $: any;

@Injectable({
    providedIn: 'root',
})
export class SignalRService extends RenderPreviewUtils {
    private connection: any;
    private hub: any;
    private count: any = 0;
    private mst: string | undefined | null = "";
    private saleActive = getKeyStorage()?.sale_ActiveId;
    private saleTabs = getKeyStorage()?.saleTabs;
    private destroy = inject(DestroyRef);
    constructor(private createOrderStore: CreateOrderStore,
        private orderStore: OrderStore,
        private utilService: UtilService,
        private router: Router,
        private unitStore: UnitStore,
        private keygaimStore: KeygaimStore,
        private billService: BillService,
        private unitService: UnitService,
        private authService: AuthService,

        @Inject(LoadingService) private loadingService: LoadingService,
    ) {
        super();
        this.keygaimStore.getConfigQrcodeInfo("QRCODE_INFO")
    }

    public startConnection() {
        if (this.connection != null) {
            return;
        }
        this.connection = $.hubConnection(`${environment.hubConnection}`);
        this.hub = this.connection.createHubProxy('printHub');
        this.count++;
        if (this.count <= 1) {
            this.registerPrintEvent();

        }
        this.connection.start()
            .done(async () => {
                console.log('Connected to SignalR')
            })
            .fail(() => console.error('Failed to connect'));
    }

    public joinGroup(jobId: string): void {
        this.hub.invoke('subscribeToPrintStatus', jobId ?? "1").done(function () {
            console.log('Invocation succeeded');
        }).fail(function (error: any) {
            console.log('Invocation failed. Error: ');
        });
    }

    private registerPrintEvent(): void {
        this.hub.on('receivePrintCommand', this.handleReceivePrintCommand.bind(this));
    }

    async handleReceivePrintCommand(jobId: any, htmlContent: any, LogoBase64: any, LogoQrCodeBase64: any, printerName: any) {

        const iframe = document.createElement('iframe');
        iframe.style.position = 'fixed';
        iframe.style.right = '0';
        iframe.style.bottom = '0';
        iframe.style.width = '0';
        iframe.style.height = '0';
        iframe.style.border = '0';
        document.body.appendChild(iframe);

        const htmlFinal = await this.generateBillWithData(htmlContent, LogoBase64, LogoQrCodeBase64);
        // window.innerWidth <= 768
        if (true) {
            var req: CreatePrintBillPdf = {
                HtmlContent: htmlFinal
            }

            this.billService.printerBillPdft(req).subscribe({
                next: (response) => {
                    if (response.StatusCode == 200) {
                        // openPdf(response.Data);
                        this.orderStore.setFieldStore({ key: 'isShowPopup', data: true });
                        this.orderStore.setFieldStore({ key: 'base64Url', data: response.Data })
                    }
                },
                error: (err) => {
                }
            });
        } else {
            //không dùng nữa
            const doc = iframe.contentWindow!.document;
            doc.open();
            doc.write(`${htmlFinal}`);
            doc.close();

            iframe.onload = () => {
                iframe.contentWindow!.focus();
                iframe.contentWindow!.print();

                setTimeout(() => {
                    document.body.removeChild(iframe)

                }, 1000);

            };

            this.createOrderStore.updateIsPrint(true);

            if (!this.router.url.includes('sale/detail/') && !this.router.url.includes('/sale')) {

                this.orderStore.updateOrderInfo(null);
            }
        }

    }


    private async generateBillWithData(htmlContent: string, logoBase64: string, logoQrCodeBase64: string) {
        let result = '';
        let currentUnit: any = null;

        var unitResponse = await firstValueFrom(this.unitService.getUnit());
        if (unitResponse?.StatusCode == 200) {
            currentUnit = unitResponse.Data;
        }

        if (this.router.url.includes('sale/detail/')
            || this.router.url.includes('sale')
            || this.router.url.includes('order-test')
        ) {
            const item = await firstValueFrom(this.orderStore.getOrder$);

            if (!item) return;

            const data = await this.getDataFromOrderDetail(item, currentUnit, logoBase64, logoQrCodeBase64);
            result = this.renderTemplateDynamic(htmlContent, data);;

            return result;

        } else if (this.router.url.includes('sale/create')) {
            const activeId = CusStorageManager.getFromLocalStorage(`${this.saleActive}`) != null ? JSON.parse(CusStorageManager.getFromLocalStorage(`${this.saleActive}`)!) : "";
            const bill = CusStorageManager.getFromLocalStorage(`${this.saleTabs}`) != null ? JSON.parse(CusStorageManager.getFromLocalStorage(`${this.saleTabs}`)!) : "";

            const currentBill = bill.find((item: any) => item.uuId == activeId);
            // console.log(currentBill,' current bill');

            // if (currentBill?.shop_id == "") {
            //     const data = await this.getDataFromBill(currentBill, currentUnit, logoBase64, logoQrCodeBase64);
            //     const result = this.renderTemplateDynamic(htmlContent, data);
            //     return result;
            // }

            let item = null;
            this.orderStore.getOrder$
                .subscribe(order => {
                    if (order) {
                        item = order;
                    }
                });

            const data = await this.getDataFromOrderDetail(item, currentUnit, logoBase64, logoQrCodeBase64);
            result = this.renderTemplateDynamic(htmlContent, data);;

            return result;

        }
        else {
            const activeId = CusStorageManager.getFromLocalStorage(`${this.saleActive}`) != null ? JSON.parse(CusStorageManager.getFromLocalStorage(`${this.saleActive}`)!) : "";
            const bill = CusStorageManager.getFromLocalStorage(`${this.saleTabs}`) != null ? JSON.parse(CusStorageManager.getFromLocalStorage(`${this.saleTabs}`)!) : "";

            const currentBill = bill.find((item: any) => item.uuId == activeId);

            const data = await this.getDataFromBill(currentBill, currentUnit, logoBase64, logoQrCodeBase64);
            const result = this.renderTemplateDynamic(htmlContent, data);
            this.createOrderStore.closeTab(currentBill);
            return result;
        }

    }
    //không dùng
    private async getDataFromBill(item: any, unit: any, logoBase64: string, logoQrBase64: string) {
        let totalAmount = 0;
        let totalCk = 0;
        let totalSalePrice = 0;
        let tienThueHoaDon = 0;
        let note = "";

        var fullName = this.authService.getFullNameFromToken();


        const items = item.items.map((item: any) => {
            const data = {
                Ten_Hang_Hoa: item?.productName ?? item?.TEN_VT,
                Ma_Hang: item?.MA_VT,
                // Ten_Hang_Hoa_Don_Gian: item?.productName ?? item?.TEN_VT,
                Don_Gia_Chiet_Khau: 0,
                So_Luong: item?.DVT_QUYDOI == 'True' ? item?.SO_LUONG_QD : item?.quantity,
                Giam_Gia: 0,
                Don_Gia_Goc: item?.DON_GIA,
                Thanh_Tien: item?.THANH_TIEN != 0 ? item?.THANH_TIEN : (item?.DVT_QUYDOI == 'True' ? item?.DON_GIA * item?.SO_LUONG_QD : item?.DON_GIA * item?.quantity),
                Price: item?.DON_GIA,
                Don_Vi_Tinh: item?.DVT_QUYDOI == 'True' ? item?.TEN_DV_TINH_QD : item?.DV_TINH,
                Chiet_Khau: 0,
                Tien_Thue: item?.THUE_VAT,
                Thue_Vat: item?.TILE_VAT
            }
            totalAmount += data.Thanh_Tien;
            totalSalePrice += item.TILE_GGIA * item.THANH_TIEN / 100
            totalCk += (item?.tinhChat == 3) ? item?.THANH_TIEN : 0
            return data;
        })


        //kiểm tra xem có giảm 20% thuế không dựa trên field isSaleTwentyPercent
        if (item?.isSaleTwentyPercent == true) {
            items.push({
                Ten_Hang_Hoa: `Đã giảm ${item?.taxSaleAmount.toLocaleString("en-US")} đồng tương ứng 20% mức tỷ lệ % để tính thuế giá trị gia tăng theo Nghị quyết số 204/2025/QH15`,
                Ma_Hang: "",
                Ten_Hang_Hoa_Don_Gian: `Đã giảm ${item?.taxSaleAmount.toLocaleString("en-US")} đồng tương ứng 20% mức tỷ lệ % để tính thuế giá trị gia tăng theo Nghị quyết số 204/2025/QH15`,
                Don_Gia_Chiet_Khau: "",
                So_Luong: "",
                Giam_Gia: "",
                Don_Gia_Goc: "",
                Thanh_Tien: "",
                Price: "",
                Don_Vi_Tinh: "",
                Chiet_Khau: ""
            })
        }

        let sumHd = 0;
        //kiểm tra xem là loại tt bao nhiêu nếu là 88 thì trừ taxsaleamoun
        this.keygaimStore.ttu$.pipe(takeUntilDestroyed(this.destroy)).subscribe(tt => {
            this.keygaimStore.tsHd$.pipe(takeUntilDestroyed(this.destroy)).subscribe(tsd => {
                if (tt == "88") {
                    sumHd = totalAmount - totalCk * 2 - item?.taxSaleAmount;
                } else if ((tt == "200" || tt == "133") && tsd?.TSHD == "1") {
                    tienThueHoaDon = this.calculateTaxTotal(item.items)
                    sumHd = totalAmount - totalCk * 2 - totalSalePrice + tienThueHoaDon
                } else if ((tt == "200" || tt == "133") && tsd?.TSHD == "0") {
                    tienThueHoaDon = ((totalAmount - totalSalePrice - totalCk * 2) * item?.ts) / 100
                    sumHd = totalAmount - totalSalePrice - totalCk * 2 + tienThueHoaDon;
                }
            });

        })


        //nếu là 200 or 133 thì total trừ giảm giá trừ ck + tiền thuế nếu ts trên cả mặt hàng

        //còn là 200 or 133 thì total trừ giảm giá trừ ck + tiền thuế nếu ts trên 

        var mau = getKeyStorage()?.mauHd;
        var kyHieu = getKeyStorage()?.kyHieuHd;
        var maData = JSON.parse(CusStorageManager.getFromLocalStorage(mau!)!);
        var kyHieuData = JSON.parse(CusStorageManager.getFromLocalStorage(kyHieu!)!);


        if (item?.invoiceType == "DC" || item?.invoiceType == "TT") {
            if (item?.invoiceType == "DC") {
                note = `Hóa đơn điều chỉnh cho hóa đơn Mẫu số ${item?.rootInvoice?.MAUFULLHD} ký hiệu ${item?.rootInvoice?.KY_HIEU} số  ${item?.rootInvoice?.SO_HD} ngày ${formatDateYYYYmmDD(new Date(item?.rootInvoice?.NGAY), 'dd-MM-yyyy')}`
            } else if (item?.invoiceType == "TT") {
                note = `Hóa đơn thay thế cho hóa đơn Mẫu số ${item?.rootInvoice?.MAUFULLHD} ký hiệu ${item?.rootInvoice?.KY_HIEU} số  ${item?.rootInvoice?.SO_HD} ngày ${formatDateYYYYmmDD(new Date(item?.rootInvoice?.NGAY), 'dd-MM-yyyy')}`
            }
        }

        var tongthanhtoan = item?.pttt == "1" ? 0 : (item?.pttt == "5" ? sumHd : item?.TONGTIEN ?? sumHd);
        var res = {
            Logo_Don_Vi: '<img src="https://acman.vn/wp-content/uploads/2023/12/29e499044f6ce632bf7d.jpg" style="max-width: 200px;" />',
            Ten_Don_Vi: `${unit?.Ten_dv}`,
            Dia_Chi: `${unit?.Dia_chi}`,
            Phuong_Xa: `${unit?.QHuyen}`,
            Dien_Thoai: `${unit?.Tel}`,
            Quan_Huyen: `${unit?.City}`,
            Nhan_Vien_Ban_Hang: fullName,
            Tieu_De_In: "HÓA ĐƠN BÁN HÀNG",
            KyHieu: maData! + kyHieuData!,
            Phuong_Thuc_Thanh_Toan: 'TM/CK',
            Ma_Don_Hang: item?.code,



            Ngay: new Date().getDate(),
            Thang: new Date().getMonth() + 1,
            Nam: new Date().getFullYear(),

            Ghi_chu_hoadon_tt_dc: note,

            Ten_Khach_Hang: item?.customer?.TEN_VT,
            Dien_Thoai_Khach_Hang: item?.customer?.TEL,
            Dia_Chi_Khach_Hang: item?.customer?.DIACHI,
            Phuong_Xa_Khach_Hang: "",
            // Khu_Vuc_Khach_Hang_QH_TP: "",
            Items: items,

            Tong_Tien_Hang: totalAmount - totalCk,
            // Chiet_Khau_Hoa_Don_Phan_Tram: item.ck + '%',
            Giam_Gia_Chiet_Khau: totalCk + totalSalePrice,
            Tile_Vat: item?.ts + '%',
            Tien_Thue: tienThueHoaDon,
            Tong_Cong: sumHd,
            //1-cong 5-ngan 4-mặt
            Tong_Thanh_Toan: this.formatNumber(tongthanhtoan),
            Tong_Can_Tra_Lai: this.formatNumber(tongthanhtoan > sumHd ? tongthanhtoan - sumHd : 0),
            // item?.pttt == "1" ? 0 : (item?.pttt == "5" ? sumHd : item?.TONGTIEN)
            Tong_Cong_Bang_Chu: this.utilService.docSoThanhChu(sumHd),
            Ma_QR: '',
        }

        if (logoBase64 != '' || logoBase64 != undefined) {
            res = {
                ...res,
                Logo_Don_Vi: `<img src="${logoBase64}" style="max-width: 150px;" />`
            }
        }

        var response = await this.generateQrCode(logoQrBase64, sumHd, maData! + kyHieuData!, item?.SO_HD, item);

        if (response != '' || response != undefined) {
            res = {
                ...res,
                Ma_QR: `<img src="data:image/png;base64, ${response}" style="width:128px;height:128px;" />`
            }
        }

        return res;
    }
    calculateTaxTotal(items: any[]): number {
        if (!Array.isArray(items)) return 0;

        return items.reduce((sum, item: any) => {
            const discount =
                item.TIEN_GGIA != null
                    ? item.TIEN_GGIA
                    : item.TIEN_GIAMGIA != null
                        ? item.TIEN_GIAMGIA
                        : 0;

            const thanhTien =
                item.tinhChat === 1
                    ? item.THANH_TIEN - discount
                    : item.tinhChat === 3
                        ? -item.THANH_TIEN
                        : 0;

            const thueVat = this.convertThueVat(item.THUE_VAT) / 100;

            return sum + thanhTien * thueVat;
        }, 0);
    }
    private convertThueVat(thueVat: string) {
        switch (thueVat) {
            case '0%':
                return 0
            case '5%':
                return 5
            case '8%':
                return 8
            case '10%':
                return 10
            case 'KCT':
                return 0
            case 'KKKNT':
                return 0
            default:
                return 0
        }

    }

    private async getDataFromOrderDetail(item: any, unit: any, logoBase64: string, logoQrCodeBase64: string) {
        let note = "";

        const items = item?.Products.map((item: any) => {
            const data = {
                Ten_HangHoa: item?.TEN,
                Ma_Hang: item?.MA,
                Don_Gia_Chiet_Khau: 0,
                SL: item?.DVT_QUYDOI == 'True' ? item?.SO_LUONG_QD : item?.SO_LUONG,
                Giam_Gia: 0,
                Don_Gia_Goc: item?.DON_GIA,
                ThanhTien: item?.THANH_TIEN,
                DonGia: item?.DON_GIA,
                DVT: item?.DVT_QUYDOI == 'True' ? item?.TEN_DV_TINH_QD : item?.DV_TINH,
                Chiet_Khau: 0,
                Tien_Thue: this.formatNumber((item?.THANH_TIEN - item?.TIEN_GGIASP) * this.convertThueVat(item?.THUE_VATSP) / 100),
                Thue_Vat: item?.THUE_VATSP
            }
            return data;
        })



        if (item?.GIAM_VAT == true) {
            items.push({
                Ten_HangHoa: `Đã giảm ${item?.THUE_VAT.toLocaleString("en-US")} đồng tương ứng 20% mức tỷ lệ % để tính thuế giá trị gia tăng theo Nghị quyết số 204/2025/QH15`,
                Ma_Hang: "",
                Ten_Hang_Hoa_Don_Gian: `Đã giảm ${item?.THUE_VAT.toLocaleString("en-US")} đồng tương ứng 20% mức tỷ lệ % để tính thuế giá trị gia tăng theo Nghị quyết số 204/2025/QH15`,
                Don_Gia_Chiet_Khau: "",
                SL: "",
                Giam_Gia: "",
                Don_Gia_Goc: "",
                ThanhTien: "",
                DonGia: "",
                DVT: "",
                Chiet_Khau: "",
                Tien_Thue: "",
                Thue_Vat: ""
            })
        }

        // const formatDate = moment(item?.NGAYHD_THAYTHE, "MM/DD/YYYY hh:mm:ss A")
        const formatDate = moment(item?.NGAYHD_THAYTHE, "YYYY-MM-DD HH:mm:ss").format("DD/MM/YYYY");

        // .format("DD/MM/YYYY");
        if (item?.TRANGTHAI_HD == 3) {
            note = `Hóa đơn thay thế cho hóa đơn Mẫu số ${item?.MAUFULLHD} ký hiệu ${item?.KIHIEU_THAYTHE} số  ${item?.SOHD_THAYTHE} ngày ${formatDate}`
        } else if (item?.TRANGTHAI_HD == 4) {
            note = `Hóa đơn điều chỉnh cho hóa đơn Mẫu số ${item?.MAUFULLHD} ký hiệu ${item?.KIHIEU_THAYTHE} số  ${item?.SOHD_THAYTHE} ngày ${formatDate}`
        }

        var soHd = item?.SO_HD.toString().padStart(8, '0');

        if (this.router.url.includes('sale/create')) {
            var value = await this.orderStore.loadMaxSoHd();
            var isSave = await firstValueFrom(this.orderStore.getFn$);
            if (isSave == "save") {
                soHd = (parseInt(value?.Data)).toString().padStart(8, '0');
                this.orderStore.setFieldStore({ key: 'fn', data: "" })
            } else {
                soHd = (parseInt(value?.Data) + 1).toString().padStart(8, '0');
            }
        }
        const isoString = item?.NGAY;
        // const [datePart] = isoString?.split('T');
        // const [nam, thang, ngay] = datePart?.split('-');


        const datePart = isoString.split(/[T\s]/)[0];
        const [nam, thang, ngay] = datePart.split('-');

        var tienKhachTra = await firstValueFrom(this.createOrderStore.getTienKhachTra$);


        let result = {
            Logo_DonVi: '<img src="https://acman.vn/wp-content/uploads/2023/12/29e499044f6ce632bf7d.jpg" style="max-width: 150px;" />',
            Ten_DonVi: `${unit?.Ten_dv}`,
            DiaChi: `${unit?.Dia_chi}`,
            PhuongXa: `${unit?.QHuyen}`,
            DienThoai: `${unit?.Tel}`,
            TinhTP: `${unit?.City}`,
            MST_DonVi: `${unit?.Ma_so}`,
            NhanVien_BH: item?.NV_GIAOHANG,
            MST_KH: item?.MST,

            Tieu_De_In: "HÓA ĐƠN BÁN HÀNG",
            KyHieu: item?.MAUFULLHD + item?.KYHIEU_HD,
            So_HĐ: soHd,
            HTTT: 'TM/CK',

            Ngay: ngay,
            Thang: thang,
            Nam: nam,

            Thaythe_Dieuchinh_HD: note,

            Ten_KH: item?.TEN_VT,
            DienThoai_KH: item?.TEL == "" ? item?.Customer?.TEL : item?.TEL,
            DiaChi_KH: item?.DIA_CHI,
            Diachi_Giaohang: item?.DIA_CHI_NHAN != "" ? item?.DIA_CHI_NHAN : item?.DIA_CHI,
            Items: items,

            Tong_TienHang: item?.TIEN_HANG,


            GiamGia_ChietKhau: item?.CHIET_KHAU + item?.TIEN_GGIA,
            Tile_Vat: item?.TILE_VAT == 0 || item?.TILE_VAT == -1 || item?.TILE_VAT == -2 ? "" : item?.TILE_VAT + '%',
            TienThue: item?.GIAM_VAT != true ? item?.THUE_VAT : 0,

            TongCong: this.formatNumber(item?.TONG_TIEN),
            //1-cong 5-ngan 4-mặt
            Tien_KhachTra: this.formatNumber(item?.TIEN_MAT != 0 ? item?.TIEN_MAT : (item?.TIEN_CARD != 0 ? item?.TIEN_CARD : 0)),
            Tien_TraLai: "",
            TongTien_BangChu: this.utilService.docSoThanhChu(item?.TONG_TIEN),
            Ma_QR: '',
            Gio: new Date(isoString).getHours() + ":" + new Date(isoString).getMinutes(),
        };

        if (this.router.url.includes('sale/create')) {
            if (item?.TIEN_MAT != 0) {
                if (tienKhachTra - item?.TONG_TIEN > 0) {
                    result.Tien_KhachTra = tienKhachTra;
                    result.Tien_TraLai = this.formatNumber(tienKhachTra - item.TONG_TIEN)
                }
            }
        }

        if (logoBase64 != '') {
            result = {
                ...result,
                Logo_DonVi: `<img src="${logoBase64}" style="max-width: 150px;" />`
            }
        }

        if (logoQrCodeBase64 != '') {
            const url = await this.generateQrCode(logoQrCodeBase64, item?.TONG_TIEN, item?.MAUFULLHD + item?.KYHIEU_HD, soHd, item);
            result = {
                ...result,
                Ma_QR: `<img src="data:image/png;base64, ${url}"  width="128px" heigh="128px;" />`
            }
        }
        return result;
    }

    async generateQrCode(base64: string, totalAmount: number, mauKyHieu: any, soHd: any, customer: any) {
        var tk_qrcode = defaultBankInfor.tk_qrcode;
        var nh_qrcode = defaultBankInfor.nh_qrcode;
        var ten_tkqrcode = defaultBankInfor.ten_tkqrcode;
        var bankCode = '';
        var bankBin = '';
        let bankData: any = []

        const respo = await firstValueFrom(this.billService.getBanks());
        bankData = respo.Data;
        bankBin = nh_qrcode.split('-')[0].trim();



        var code = bankData.filter((x: any) => x.bin == bankBin);
        if (code?.length > 0) {
            bankCode = code[0]?.code;
        }

        this.keygaimStore.qrcodeInfo$.subscribe(item => {

            if (item?.TK_QRCODE != '' && item?.TK_QRCODE != undefined) {
                tk_qrcode = item?.TK_QRCODE
            }
            if (item?.NH_QRCODE != '' && item?.NH_QRCODE != undefined) {
                nh_qrcode = item?.NH_QRCODE;
            }
            if (item?.TEN_TK_QRCODE != '' && item?.TEN_TK_QRCODE != undefined) {
                ten_tkqrcode = item?.TEN_TK_QRCODE;
            }

            bankBin = nh_qrcode.split('-')[0].trim();

            var code = bankData.filter((x: any) => x.bin == bankBin);
            if (code?.length > 0) {
                bankCode = code[0]?.code;
            }

        })

        const pureBase64 = base64.split(',')[1];
        const description = (customer?.Customer?.MST != "" && customer?.Customer?.MST != null ? customer?.Customer?.MST : (customer?.Customer?.SO_CMT != "" && customer?.Customer?.SO_CMT != null ? customer?.Customer?.SO_CMT : customer?.Customer?.MA_VT)) + ` Thanh toan HD ${mauKyHieu} ${removeBeforeZero(soHd)}`;


        //gội api generate qrcode here á
        const req: QrcodeRequest = {
            BankBin: bankBin,
            BankCode: bankCode,
            BankAccountNumber: tk_qrcode,
            Description: description,
            TotalAmount: totalAmount,
            LogoBase64: pureBase64,
        }

        const response = await firstValueFrom(this.billService.generateQrcode(req));

        if (response?.StatusCode == 200) {
            return response.Data;
        }
        return "";

    }
    public stopConnection() {
        // this.connection?.stop();
    }


}
