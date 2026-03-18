import { ComponentStore } from '@ngrx/component-store';
import { switchMap, tap } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { tapResponse } from '@ngrx/operators';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response';
import { CountSaleRequest } from '../models/request/dashboard/count-sale-request';
import { DashboardService } from '../services/api/dashboard.service';
import { CountSaleResponse } from '../models/response/dashboard/dashboard-response';
import { ReportSaleRequest } from '../models/request/dashboard/report-sale-request';
import { ReportSaleResponse } from '../models/response/dashboard/report-sale-response';

interface Summary {
    tongSoHd: number;    // Số hóa đơn
    tongDoanhThu: number;     // Tổng doanh thu
    tongTienMat: number;      // Tiền mặt
    tongNganHang: number;      // Tiền ngân hàng
    tongCongno: number;      // Công nợ
    tongGiamGia: number;
    tongThue: number;
}

interface CountState {
    daily: Summary;
    monthly: Summary;
    weekly: Summary;
    quarterly: Summary;
    yearly: Summary;
    timestamp: Date; // hoặc string nếu là ISO string
}

export interface DashboardState {
    getDashboardLoading: boolean;
    totalInvoice: number;
    totalAmount: CountState;

    dataSale: any;
    dataTopProduct: any;

    filterTopProductMonth: any;
    filterTopProductType: any;

    filterSale: {
        byMonth: string;
        byType: string;
    };
}

@Injectable({ providedIn: 'root' })
export class DashboardStore extends ComponentStore<DashboardState> {
    constructor(
        private dashboardService: DashboardService,
    ) {
        super(<DashboardState>{
            getDashboardLoading: false,
            totalInvoice: 0,
            totalAmount: {

            },
            dataSale: [],
            dataTopProduct: [],
            filterTopProductMonth: "today",
            filterTopProductType: 1,
            filterSale: {
                byMonth: "today",
                byType: "dd/MM/yyyy"
            }
        });
    }

    readonly getTotalInvoice$ = this.select((state) => state.totalInvoice);
    readonly getTotalAmount$ = this.select((state) => state.totalAmount);
    readonly getDashboardLoading$ = this.select((state) => state.getDashboardLoading);
    readonly getDataSale$ = this.select((state) => state.dataSale);
    readonly getDataTopProduct$ = this.select((state) => state.dataTopProduct);
    readonly getFilterTopProductByType$ = this.select((state) => state.filterTopProductType);
    readonly getFilterTopProductByMonth$ = this.select((state) => state.filterTopProductMonth);
    readonly getFilterSaleByMonth$ = this.select(state => state.filterSale.byMonth);
    readonly getFilterSaleByType$ = this.select(state => state.filterSale.byType);




    readonly dataDashboardVm$ = this.select(
        this.getTotalInvoice$, this.getTotalAmount$, this.getDashboardLoading$, this.getDataSale$, this.getDataTopProduct$, this.getFilterSaleByMonth$, (totalInvoice, totalAmount, getDashboardLoading, getDataSale, getDataTopProduct, getFilterSaleByMonth) => ({
            totalInvoice,
            totalAmount,
            getDashboardLoading,
            getDataSale,
            getDataTopProduct,
            getFilterSaleByMonth
        })
    );

    readonly getTotalInvoiceInDay = this.effect((param$: Observable<CountSaleRequest>) => param$.pipe(
        tap(() => this.patchState({ getDashboardLoading: true })),
        switchMap((param) => this.dashboardService.getCountSaleStatic(param).pipe(
            tapResponse((response: ApiResponse<any>) => {
                const data = response.Data;

                this.patchState({
                    getDashboardLoading: false,
                    totalAmount: {
                        daily: {
                            tongSoHd: data.TongSoHoaDonTheoNgay,
                            tongDoanhThu: data.TongDThuTheoNgay,
                            tongCongno: data.TongCongNoTheoNgay,
                            tongNganHang: data.TongNganHangTheoNgay,
                            tongTienMat: data.TongTienMatTheoNgay,
                            tongGiamGia: data.TongGiamGiaTheoNgay,
                            tongThue: data.TongThueTheoNgay,
                        },
                        monthly: {
                            tongSoHd: data.TongSoHoaDonTheoThang,
                            tongDoanhThu: data.TongDthuTheoThang,
                            tongCongno: data.TongCongNoTheoThang,
                            tongNganHang: data.TongNganHangTheoThang,
                            tongTienMat: data.TongTienMatTheoThang,
                            tongGiamGia: data.TongGiamGiaTheoThang,
                            tongThue: data.TongThueTheoThang
                        },
                        weekly: {
                            tongSoHd: data.TongSoHoaDonTheoTuan,
                            tongDoanhThu: data.TongDthuTheoTuan,
                            tongCongno: data.TongCongNoTheoTuan,
                            tongNganHang: data.TongNganHangTheoTuan,
                            tongTienMat: data.TongTienMatTheoTuan,
                            tongGiamGia: data.TongGiamGiaTheoTuan,
                            tongThue: data.TongThueTheoTuan
                        },
                        quarterly: {
                            tongSoHd: data.TongSoHoaDonTheoQuy,
                            tongDoanhThu: data.TongDthuTheoQuy,
                            tongCongno: data.TongCongNoTheoQuy,
                            tongNganHang: data.TongNganHangTheoQuy,
                            tongTienMat: data.TongTienMatTheoQuy,
                            tongGiamGia: data.TongGiamGiaTheoQuy,
                            tongThue: data.TongThueTheoQuy
                        },
                        yearly: {
                            tongSoHd: data.TongSoHoaDonTheoNam,
                            tongDoanhThu: data.TongDthuTheoNam,
                            tongCongno: data.TongCongNoTheoNam,
                            tongNganHang: data.TongNganHangTheoNam,
                            tongTienMat: data.TongTienMatTheoNam,
                            tongGiamGia: data.TongGiamGiaTheoNam,
                            tongThue: data.TongThueTheoNam
                        },
                        timestamp: data.Timestamp
                    }
                });

            }, error => {
                this.patchState({ getDashboardLoading: false });
            })
        ))
    ));

    readonly getReportSale = this.effect((param$: Observable<ReportSaleRequest>) => param$.pipe(
        tap(() => this.patchState({ getDashboardLoading: true })),
        switchMap((param) => this.dashboardService.getReportSale(param).pipe(
            tapResponse((response: ApiResponse<ReportSaleResponse>) => {

                // const fakeData = [
                //     { "Subject": "01", "Value": 0.0, "Group": "", "Total": 186234.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "02", "Value": 0.0, "Group": "", "Total": 144801.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "03", "Value": 0.0, "Group": "", "Total": 367912.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "04", "Value": 0.0, "Group": "", "Total": 204551.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "05", "Value": 0.0, "Group": "", "Total": 102308.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "06", "Value": 0.0, "Group": "", "Total": 275437.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "07", "Value": 0.0, "Group": "", "Total": 391502.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "08", "Value": 0.0, "Group": "", "Total": 158776.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "09", "Value": 0.0, "Group": "", "Total": 239404.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "10", "Value": 0.0, "Group": "", "Total": 301799.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "11", "Value": 0.0, "Group": "", "Total": 229005.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "12", "Value": 0.0, "Group": "", "Total": 121978.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "13", "Value": 0.0, "Group": "", "Total": 372992.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "14", "Value": 0.0, "Group": "", "Total": 340761.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "15", "Value": 0.0, "Group": "", "Total": 117812.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "16", "Value": 0.0, "Group": "", "Total": 198556.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "17", "Value": 0.0, "Group": "", "Total": 305210.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "18", "Value": 0.0, "Group": "", "Total": 382145.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "19", "Value": 0.0, "Group": "", "Total": 110239.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "20", "Value": 0.0, "Group": "", "Total": 280401.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "21", "Value": 0.0, "Group": "", "Total": 145761.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "22", "Value": 0.0, "Group": "", "Total": 366704.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "23", "Value": 0.0, "Group": "", "Total": 219544.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "24", "Value": 0.0, "Group": "", "Total": 198711.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "25", "Value": 0.0, "Group": "", "Total": 124556.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "26", "Value": 0.0, "Group": "", "Total": 340121.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "27", "Value": 0.0, "Group": "", "Total": 398214.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "28", "Value": 0.0, "Group": "", "Total": 133120.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "29", "Value": 0.0, "Group": "", "Total": 157909.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "30", "Value": 0.0, "Group": "", "Total": 289134.0, "ExtraOrderBy": "0001-01-01T00:00:00" },
                //     { "Subject": "31", "Value": 0.0, "Group": "", "Total": 401100.0, "ExtraOrderBy": "0001-01-01T00:00:00" }
                // ]

                this.patchState({
                    getDashboardLoading: false,
                    dataSale: response.Data
                    // dataSale: fakeData
                });

            }, error => {
                this.patchState({ getDashboardLoading: false });
            })
        ))
    ));

    readonly getReportTopProduct = this.effect((param$: Observable<ReportSaleRequest>) => param$.pipe(
        tap(() => this.patchState({ getDashboardLoading: true })),
        switchMap((param) => this.dashboardService.getReportTopProduct(param).pipe(
            tapResponse((response: ApiResponse<ReportSaleResponse>) => {

                if (response.StatusCode == 200) {
                    this.patchState({
                        getDashboardLoading: false,
                        dataTopProduct: response.Data
                    });
                }

            }, error => {
                this.patchState({ getDashboardLoading: false });
            })
        ))
    ));


    readonly changeFilterTopProductByType = this.updater((state, data: any) => ({
        ...state,
        filterTopProductType: data
    }));

    readonly changeFilterTopProductByMonth = this.updater((state, data: any) => ({
        ...state,
        filterTopProductMonth: data
    }));

    readonly setFilterByMonth = this.updater((state, month: string) => ({
        ...state,
        filterSale: {
            ...state.filterSale,
            byMonth: month
        }
    }));

    readonly setFilterByType = this.updater((state, type: string) => ({
        ...state,
        filterSale: {
            ...state.filterSale,
            byType: type
        }
    }));

    // readonly createOrder = this.effect((param$: Observable<CreateOrderRequest>) => param$.pipe(
    //     tap(() => this.patchState({ getFormOrderLoading: true })),
    //     switchMap((param) => this.orderService.createOrder(param).pipe(
    //         tapResponse((response) => {
    //             this.patchState({ getFormOrderLoading: false });
    //             void this.router.navigate(['ecommerce']);
    //         }, error => {
    //             console.log(error);
    //         })
    //     ))
    // ));

    // readonly getDetailOrder = this.effect((param$: Observable<string>) => param$.pipe(
    //     tap(() => this.patchState({ getFormOrderLoading: true })),
    //     switchMap((param) => this.orderService.getOrder(param).pipe(
    //         tapResponse((response: ApiResponse<OrderDetailResponse>) => {
    //             CusStorageManager.saveToLocalStorage("mauHd", response.Data.MAUFULLHD);
    //             CusStorageManager.saveToLocalStorage("kyHieuHd", response.Data.KYHIEU_HD);
    //             this.patchState({ getFormOrderLoading: false, orderInfo: response.Data });
    //         }, error => {
    //             console.log(error);
    //         })
    //     ))
    // ));


    // readonly deleteOrder = this.effect((param$: Observable<any>) => param$.pipe(
    //     tap(() => this.patchState({ getFormOrderLoading: true })),
    //     switchMap((param) => this.orderService.deleteOrder(param).pipe(
    //         tapResponse((response) => {
    //             this.patchState({ getFormOrderLoading: false });
    //         }, error => {
    //             console.log(error);
    //         })
    //     ))
    // ));

}
