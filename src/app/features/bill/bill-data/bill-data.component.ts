import { Component, Inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { HeaderSectionComponent } from "../../invoice/components/header-section/header-section.component";
import { NgFor, NgIf } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { BillService } from '../../../core/services/api/bill.service';
import { SearchBillRequest } from '../../../core/models/request/bill/search-bill-request';
import { BillDefaultService } from '../../../core/services/api/bill-default.service';
import { DropdownModule } from 'primeng/dropdown';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { firstValueFrom, forkJoin } from 'rxjs';
import { TableModule } from 'primeng/table';
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';
import { TabsBillComponent } from '../components/tabs-bill/tabs-bill.component';
import { PrintTemplatePopupComponent } from '../components/print-template-popup/print-template-popup.component';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { RenderPreviewUtils } from '../helper';
import { AmCusModalComponent } from '@hello_nam/ui-sdk';
import { AuthService } from 'app/core/services/api/auth.service';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { DeleteBillRequest, QrcodeRequest, SetDefaultBillRequest } from 'app/core/models/request/bill/create-bill-request';
import { MessageService } from 'primeng/api';
import { billTypes, defaultBankInfor } from 'app/core/constant/constant';
import { ToastModule } from 'primeng/toast';
import { dataForTemplate } from '../data';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { LoadingService } from 'app/core/services/loading.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AuthStore } from 'app/core/stores/auth.store';
import { notiTime } from '@shared/utils/utils';
import { BreadcrumbComponent_ } from '@shared/components/breadcrumb/breadcrumb.component';
import { UnitStore } from 'app/core/stores/unit.store';
import { CusStorageManager } from 'app/core/services/storage.service';
declare var kendo: any;

@UntilDestroy()
@Component({
    selector: 'app-bill-management-data',
    imports: [
        TabsBillComponent,
        InputTextModule,
        DialogModule,
        BreadcrumbComponent_,
        PrintTemplatePopupComponent,
        NgIf,
        DropdownModule,
        ReactiveFormsModule,
        FormsModule,
        TableModule,
        CheckboxModule,
        ButtonModule,
        AmButtonComponent,
        ConfirmModalComponent,
        AmCusModalComponent,
        ToastModule,
        NgFor
    ],
    templateUrl: './bill-data.component.html',
    styleUrl: './bill-data.component.css'
})
export class BillDataComponent extends RenderPreviewUtils implements OnInit, OnDestroy {
    @ViewChild("confirmModal") confirmModal!: ConfirmModalComponent;
    type: string = '1';
    isEditMode: boolean = false;
    typeTemplateForMain: string = 'BH-Bill-HD';
    typeTemplate: string = 'BH';
    items: any = null;
    selectedDefault: any;
    selectedItem: any;
    billsByUserId: any = [];
    isShowModal: boolean = false;
    currentItemOnSearch: any;
    item: any;
    userId: any = 1;
    currentBillId: string = "";
    currentNameBill: string = "";

    isDefault = true;
    dataForTemp: any;
    printTemplates = [
        //mẫu 80 loại 1
        {
            id: 4, content: ` <div id="ac-cke-temp">
        <style>
            .printBox {
                font-family: Arial, sans-serif;
                font-size: 11px;
            }

            table {
                page-break-inside: auto;
                border-collapse: collapse;
            }

            table td {
                word-wrap: break-word;
            }

            tr {
                page-break-inside: avoid;
                page-break-after: auto
            }

            img {
                max-width: 100%;
                height: auto;
            }
        </style>
        <div class="printBox">
            <table style="width:100%">
                <tbody>
                    <tr>
                        <td style="text-align:center">
                            <table style="width:100%">
                                <tbody>
                                    <tr>
                                        <td style="font-size:11px; text-align:center">{Logo_Cua_Hang}</td>
                                    </tr>
                                    <tr>
                                        <td style="font-size:18px; text-align:center">
                                            <strong>{Ten_Cua_Hang}</strong>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="font-size:11px; text-align:center">Địa chỉ: {Dia_Chi_Cua_Hang} -
                                            {Phuong_Xa_Cua_Hang} - {Khu_Vuc_Cua_Hang_QH_TP}</td>
                                    </tr>
                                    <tr>
                                        <td style="font-size:11px; text-align:center">Điện thoại:
                                            {Dien_Thoai_Cua_Hang}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </td>
                    </tr>
                </tbody>
            </table>
            <div style="padding:10px 0 0; text-align:center"><strong style="font-size:12px">{Tieu_De_In}</strong></div>
            <table style="width:100%">
                <tbody>
                    <tr>
                        <td style="font-size:11px; text-align:center">Số HĐ: {Ma_Don_Hang}</td>
                    </tr>
                    <tr>
                        <td style="font-size:11px; text-align:center">Ngày {Ngay} tháng {Thang} năm {Nam}</td>
                    </tr>
                </tbody>
            </table>
            <table border="1" cellpadding="3" cellspacing="0"
                style="border-collapse:collapse; border:1px solid black; width:100%">
                <tbody>
                    <tr>
                        <td style="text-align:center; width:6%"><strong><span style="font-size:11px">TT</span></strong>
                        </td>
                        <td style="text-align:center"><strong><span style="font-size:11px">Sản phẩm</span></strong>
                        </td>
                        <td style="text-align:center; width:18%"><strong><span style="font-size:11px">Đơn
                                    giá</span></strong></td>
                        <td style="text-align:center; width:8%"><strong><span style="font-size:11px">SL</span></strong>
                        </td>
                        <td style="text-align:center; width:20%"><strong><span style="font-size:11px">Thành
                                    tiền</span></strong></td>
                    </tr>
                    <tr>
                        <td style="text-align:center"><span style="font-size:12px">{STT}</span></td>
                        <td><span style="font-size:12px">{Ten_Hang_Hoa}</span></td>
                        <td style="text-align: left;"><span style="font-size:11px;">{Don_Gia_Chiet_Khau} <span style="text-decoration: line-through;">{Don_Gia_Goc}</span></span></td>
                        <td style="text-align:center"><span style="font-size:11px">{So_Luong}</span></td>
                        <td style="text-align:right"><span style="font-size:11px">{Thanh_Tien}</span></td>
                    </tr>
                </tbody>
            </table>
            <table border="0" cellpadding="3" cellspacing="0"
                style="border-collapse:collapse; margin-top:5px; width:98%">
                <tfoot>
                    <tr>
                        <td style="font-size:11px; font-weight:bold; text-align:right; white-space:nowrap">Tổng tiền
                            hàng:</td>
                        <td style="font-size:11px; font-weight:bold; text-align:right">{Tong_Tien_Hang}</td>
                    </tr>
                    <tr>
                        <td style="font-size:11px; font-weight:bold; text-align:right; white-space:nowrap">Chiết
                            khấu {Chiet_Khau_Hoa_Don_Phan_Tram}:</td>
                        <td style="font-size:11px; font-weight:bold; text-align:right">{Chiet_Khau_Hoa_Don}</td>
                    </tr>
                    <tr>
                        <td style="font-size:11px; font-weight:bold; text-align:right; white-space:nowrap">Tổng
                            thanh toán:</td>
                        <td style="font-size:11px; font-weight:bold; text-align:right">{Tong_Cong}</td>
                    </tr>
                    <tr>
                        <td colspan="2" style="font-size:11px; font-style:italic; text-align:left"><br></td>
                    </tr>
                    <tr>
                        <td colspan="2" style="font-size:11px; font-weight:bold; text-align:center">{Ma_QR}</td>
                    </tr>
                </tfoot>
            </table>
            <table style="margin-top:20px; width:100%">
                <tbody>
                    <tr>
                        <td style="font-size:11px; font-style:italic; text-align:center">Xin Cảm ơn Quý khách và Hẹn
                            gặp lại!</td>
                    </tr>
                    <tr>
                        <td style="font-size:9px; font-style:italic; text-align:center"><br></td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`, type: 'BH', name: 'Khổ 80 - loại 1'
        },
        //khổ a5 loại 1
        {
            id: 1, content: `  
          <div id="am-cke-temp">
        <style>
            .printBox {
                font-family: Arial, sans-serif;
            }

            table {
                page-break-inside: auto
            }

            tr {
                page-break-inside: avoid;
                page-break-after: auto
            }
        </style>
        <div class="printBox">
            <div style="text-align:center">
                <table border="0" cellpadding="1" cellspacing="1" style="width:100%">
                    <tbody>
                        <tr>
                            <td width="20%" style="text-align:center">{Logo_Cua_Hang}</td>
                            <td style="text-align:center"><span style="font-family:Times New Roman,Times,serif"><span
                                        style="font-size:18px"><strong>{Ten_Cua_Hang}</strong></span></span><br><span
                                    style="font-size:14px"><span
                                        style="font-family:Times New Roman,Times,serif"><strong>Địa
                                            chỉ:</strong>&nbsp;{Dia_Chi_Cua_Hang}
                                        {Phuong_Xa_Cua_Hang}&nbsp;{Khu_Vuc_Cua_Hang_QH_TP}<br><strong>Sđt:&nbsp;</strong>{Dien_Thoai_Cua_Hang}</span> </span></td>
                        </tr>
                        <tr>
                            <td width="25%"><br></td>
                            <td style="text-align:right"><span style="font-size:14px"><span
                                        style="font-family:Times New Roman,Times,serif"><em>Số:</em>
                                    </span><strong><span
                                            style="font-family:Times New Roman,Times,serif">{Ma_Don_Hang}</span></strong></span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <table style="width:100%">
                <tbody>
                    <tr>
                        <td colspan="2" width="50%" style="text-align:center"><strong><span style="font-size:16px"><span
                         style="font-family:Times New Roman,Times,serif">{Tieu_De_In}</span></span></strong></td>
                    </tr>
                    <tr>
                        <td width="50%"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif">Khách hàng:
                                    {Khach_Hang}</span></span></td>
                        <td><span style="font-size:13px"><span style="font-family:Times New Roman,Times,serif">Số
                                    điện thoại: {So_Dien_Thoai}</span></span></td>
                    </tr>
                    <tr>
                        <td colspan="2"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif">Địa chỉ: {Dia_Chi_Khach_Hang}
                                    -&nbsp;{Phuong_Xa_Khach_Hang} -&nbsp;{Khu_Vuc_Khach_Hang_QH_TP}</span></span>
                        </td>
                    </tr>
                </tbody>
            </table>
            <table border="1" cellpadding="2" cellspacing="0" style="border-collapse:collapse; width:100%">
                <tbody>
                    <tr>
                        <td style="text-align:center; width:6%"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif"><strong>STT</strong></span></span>
                        </td>
                        <td style="text-align:center"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif"><strong>Tên
                                        Hàng</strong></span></span></td>
                        <td style="text-align:center; width:8%"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif"><strong>ĐVT</strong></span></span>
                        </td>
                        <td style="text-align:center; width:10%"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif"><strong>SL</strong></span></span>
                        </td>
                        <td style="text-align:center; width:12%"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif"><strong>Đơn
                                        giá</strong></span></span></td>
                        <td style="text-align:center; width:10%"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif"><strong>Chiết
                                        khấu</strong></span></span></td>
                        <td style="text-align:center; width:14%"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif"><strong>Thành
                                        tiền</strong></span></span></td>
                    </tr>
                    <tr style="border-bottom:0.5px dotted gray">
                        <td style="text-align:center"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif">{STT}</span></span></td>
                        <td><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif">{Ten_Hang_Hoa_Don_Gian}</span></span>
                        </td>
                        <td style="text-align:center"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif">{Don_Vi_Tinh}</span></span></td>
                        <td style="text-align:center"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif">{So_Luong}</span></span></td>
                        <td style="text-align:right"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif">{Don_Gia}</span></span></td>
                        <td style="text-align:right"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif">{Chiet_Khau}</span></span></td>
                        <td style="text-align:right"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif">{Thanh_Tien}</span></span></td>
                    </tr>
                </tbody>
            </table>
            <table border="1" cellpadding="3" cellspacing="0" style="border-collapse:collapse; width:100%">
                <tbody>
                    <tr>
                        <td style="text-align:center; width:6%"><br></td>
                        <td style="text-align:center"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif"><strong>CỘNG</strong></span></span>
                        </td>
                        <td style="text-align:right; width:8%"><br></td>
                        <td style="text-align:center; width:10%"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif">{Tong_So_Luong}</span></span>
                        </td>
                        <td style="text-align:right; width:12%"><br></td>
                        <td style="text-align:right; width:10%"><br></td>
                        <td style="text-align:right; width:14%"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif"><strong>{Tong_Cong}</strong></span></span>
                        </td>
                    </tr>
                </tbody>
            </table>
            <table border="0" cellpadding="1" cellspacing="1" style="width:100%">
                <tbody>
                    <tr>
                        <td><span style="font-size:13px"><span style="font-family:Times New Roman,Times,serif">Viết
                                    bằng chữ: {Tong_Cong_Bang_Chu}</span></span></td>
                    </tr>
                    <tr>
                        <td style="text-align:center"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif">{Ma_QR}</span></span></td>
                    </tr>
                </tbody>
            </table><br>
            <table style="width:100%">
                <tbody>
                    <tr>
                        <td width="50%" style="text-align:center"><br></td>
                        <td style="text-align:center"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif">Ngày {Ngay} tháng {Thang} năm {Nam}</span></span>
                        </td>
                    </tr>
                    <tr>
                        <td width="50%" style="text-align:center"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif">KHÁCH HÀNG</span></span></td>
                        <td style="text-align:center"><span style="font-size:13px"><span
                                    style="font-family:Times New Roman,Times,serif">NGƯỜI VIẾT HÓA ĐƠN</span></span>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
    `, type: 'BH', name: 'Khổ A5 - loại 1'
        },
        //mẫu a4 loại 2
        {
            id: 2, content: `  
    <div id="am-cke-temp">
        <style>
            .printBox {
                font-family: Arial, sans-serif;
                font-size: 14px;
            }
    
            table {
                page-break-inside: auto;
                border-collapse: collapse;
            }
    
            table td {
                white-space: normal;
                word-wrap: break-word;
                word-break: break-word;
            }
    
            tr {
                page-break-inside: avoid;
                page-break-after: auto
            }
    
            img {
                max-width: 100%;
                height: auto;
            }
        </style>
        <div class="printBox">
            <table style="width:100%">
                <tbody>
                    <tr>
                        <td width="120">{Logo_Cua_Hang}</td>
                        <td width="30"><br></td>
                        <td>
                            <div>Công ty: {Ten_Cua_Hang}</div>
                            <div>Địa chỉ: {Dia_Chi_Cua_Hang} - {Phuong_Xa_Cua_Hang} - {Khu_Vuc_Cua_Hang_QH_TP}
                            </div>
                            <div>Điện thoại: {Dien_Thoai_Cua_Hang}</div>
                        </td>
                    </tr>
                </tbody>
            </table>
          <div style="text-align:center; padding:10px 0 0;font-size: 16px;"><strong style="font-size:16px">{Tieu_De_In}</strong></div>
             <table style="margin:10px 0 15px; width:100%">
                <tbody>
                    <tr>
                        <td>Khách hàng: {Khach_Hang}</td>
                        <td width="30"><br></td>
                        <td>SĐT: {So_Dien_Thoai}</td>
                    </tr>
                    <tr>
                        <td>Địa chỉ: {Dia_Chi_Khach_Hang} - {Phuong_Xa_Khach_Hang}</td>
                        <td width="30"><br></td>
                        <td>Thanh toán: {Phuong_Thuc_Thanh_Toan}</td>
                    </tr>
                    <tr>
                        <td>Khu vực: {Khu_Vuc_Khach_Hang_QH_TP}</td>
                        <td width="30"><br></td>
                        <td>NVBH: {Nhan_Vien_Ban_Hang}</td>
                    </tr>
                </tbody>
            </table>
            <table border="1" cellpadding="3" cellspacing="0" style="border-collapse:collapse; width:100%">
                <tbody>
                    <tr>
                        <td style="text-align:center; white-space:nowrap"><strong>STT</strong></td>
                        <td style="text-align:center; white-space:nowrap"><strong>Mã hàng</strong></td>
                        <td style="text-align:center; white-space:nowrap"><strong>Tên hàng</strong></td>
                        <td style="text-align:center; white-space:nowrap"><strong>ĐVT</strong></td>
                        <td style="text-align:center; white-space:nowrap; width:10%"><strong>Số lượng</strong></td>
                        <td style="text-align:center; white-space:nowrap; width:14%"><strong>Đơn giá</strong></td>
                        <td style="text-align:center; white-space:nowrap; width:16%"><strong>Thành tiền</strong>
                        </td>
                    </tr>
                    <tr>
                        <td style="text-align:center">{STT}</td>
                        <td>{Ma_Hang}</td>
                        <td>{Ten_Hang_Hoa_Don_Gian}</td>
                        <td style="text-align:center">{Don_Vi_Tinh}</td>
                        <td style="text-align:center">{So_Luong}</td>
                        <td style="text-align:right">{Don_Gia_Sau_Chiet_Khau}</td>
                        <td style="text-align:right">{Thanh_Tien}</td>
                    </tr>
                </tbody>
            </table>
            <table border="0" cellpadding="3" cellspacing="0"
                style="border-collapse:collapse; margin-top:20px; width:100%">
                <tfoot>
                    <tr>
                        <td><br></td>
                        <td>Tổng cộng:</td>
                        <td style="text-align:center; width:10%">{Tong_So_Luong}</td>
                        <td style="text-align:right; width:14%"><br></td>
                        <td style="text-align:right; width:16%">{Tong_Tien_Hang}</td>
                    </tr>
                    <tr>
                        <td><br></td>
                        <td>Chiết khấu hóa đơn:</td>
                        <td style="text-align:right">{Chiet_Khau_Hoa_Don_Phan_Tram}</td>
                        <td style="text-align:right"><br></td>
                        <td style="text-align:right">{Chiet_Khau_Hoa_Don}</td>
                    </tr>
                    <tr>
                        <td><br></td>
                        <td>Tổng thanh toán:</td>
                        <td style="text-align:center"><br></td>
                        <td style="text-align:center"><br></td>
                        <td style="text-align:right">{Tong_Cong}</td>
                    </tr>
                    <tr>
                        <td><br></td>
                        <td>Khách hàng thanh toán:</td>
                        <td style="text-align:center"><br></td>
                        <td style="text-align:center"><br></td>
                        <td style="text-align:right">{Tong_Thanh_Toan}</td>
                    </tr>
                    <tr>
                        <td><br></td>
                        <td>Còn lại:</td>
                        <td style="text-align:center"><br></td>
                        <td style="text-align:center"><br></td>
                        <td style="text-align:right">{Tong_Can_Thanh_Toan}</td>
                    </tr>
                    <tr>
                        <td colspan="5" style="font-style:italic; text-align:right">Tổng thanh toán bằng chữ:
                            {Tong_Cong_Bang_Chu}</td>
                    </tr>
                    <tr>
                        <td><br></td>
                        <td colspan="4" style="text-align:center">{Ma_QR}</td>
                    </tr>
                </tfoot>
            </table>
            <table style="margin-top:20px; width:100%">
                <tbody>
                    <tr>
                        <td><br></td>
                        <td style="font-style:italic; text-align:center">Ngày {Ngay} tháng {Thang} năm {Nam}</td>
                    </tr>
                    <tr>
                        <td width="50%" style="text-align:center">Người mua hàng</td>
                        <td style="text-align:center">Người bán hàng</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
    `, type: 'BH', name: 'Khổ A4 - loại 2'
        },
        //mẫu a4 loại 1
        {
            id: 3, content: ` <div id="am_temp">
    <style>
       .printBox {
           font-family: Arial, sans-serif;
           font-size: 11px;
       }
    
       table {
           page-break-inside: auto;
           border-collapse: collapse;
       }
    
       table td {
           word-wrap: break-word;
           word-break: break-all;
       }
    
       tr {
           page-break-inside: avoid;
           page-break-after: auto
       }
    
       img {
           max-width: 100%;
           height: auto;
       }
    </style>
    <div class="printBox">
       <table width="100%">
           <tbody>
               <tr>
                   <td style="text-align:center">
                       <table width="100%">
                           <tbody>
                               <tr>
                                   <td style="font-size:11px; text-align:center;">{Logo_Cua_Hang}</td>
                               </tr>
                               <tr>
                                   <td style="font-size:11px; text-align:center;">
                                   <span style="font-size:13px"><strong
                                           >{Ten_Cua_Hang}</strong></span>
                                  </td>
                               </tr>
                              
                               <tr>
                                   <td style="font-size:11px; text-align:center;">Địa chỉ: {Dia_Chi_Cua_Hang} - {Phuong_Xa_Cua_Hang} - {Khu_Vuc_Cua_Hang_QH_TP}</td>
                               </tr>
                               <tr>
                                   <td style="font-size:11px; text-align:center;">Điện thoại: {Dien_Thoai_Cua_Hang}</td>
                               </tr>
                           </tbody>
                       </table>
                   </td>
               </tr>
           </tbody>
       </table>
       <div style="text-align:center; padding:10px 0 0;"><strong style="font-size:12px">{Tieu_De_In_HOA_ĐON_BAN_HANG}</strong></div>
       <table width="100%">
           <tbody>
               <tr>
                   <td style="text-align:center; font-size:11px;">Số HĐ: {Ma_Don_Hang}</td>
               </tr>
               <tr>
                   <td style="text-align:center; font-size:11px;">Ngày {Ngay} tháng {Thang} năm {Nam} </td>
               </tr>
           </tbody>
       </table>
       <table width="100%" style="margin:10px 0 15px;">
           <tbody>
               <tr>
                   <td style="font-size:11px">Khách hàng: {Khach_Hang}</td>
               </tr>
               <tr>
                   <td style="font-size:11px">SĐT: {So_Dien_Thoai}</td>
               </tr>
               <tr>
                   <td style="font-size:11px">Địa chỉ: {Dia_Chi_Khach_Hang} - {Phuong_Xa_Khach_Hang} - {Khu_Vuc_Khach_Hang_QH_TP}</td>
               </tr>
           </tbody>
       </table>
       <table style="width:98%;" cellpadding="3">
           <tbody>
               <tr>
                   <td style="width:35%; border-top:1px solid black; border-bottom:1px solid black;"><strong><span
                               style="font-size:11px;">Đơn giá</span></strong></td>
                   <td style="text-align:right;width:30%; border-top:1px solid black; border-bottom:1px solid black;">
                       <strong><span style="font-size:11px;">SL</span></strong></td>
                   <td style="text-align:right; border-top:1px solid black; border-bottom:1px solid black;">
                       <strong><span style="font-size:11px;">Thành tiền</span></strong></td>
               </tr>
               <tr>
                   <td colspan="3" style="padding-top:3px;"><span style="font-size:12px;">{Ten_Hang_Hoa}</span>
                   </td>
               </tr>
               <tr>
                   <td style="border-bottom:1px dashed black"><span style="font-size:11px;"> {Don_Gia_Chiet_Khau} <span
                               style="text-decoration: line-through;">{Don_Gia_Goc}</span></span></td>
                   <td style="text-align:right;border-bottom:1px dashed black"><span style="font-size:11px;">{So_Luong}</span>
                   </td>
                   <td style="text-align:right;border-bottom:1px dashed black"><span
                           style="font-size:11px;">{Thanh_Tien}</span></td>
               </tr>
             
           </tbody>
       </table>
       <table border="0" cellpadding="3" style="border-collapse:collapse;width: 98%; margin-top:20px;">
           <tfoot>
               <tr>
                   <td style="text-align:right; font-weight:bold;font-size:11px; white-space:nowrap;">Tổng tiền hàng:
                   </td>
                   <td style="text-align:right; font-weight:bold;font-size:11px;">{Tong_Tien_Hang}</td>
               </tr>
               <tr>
                   <td style="text-align:right; font-weight:bold;font-size:11px; white-space:nowrap;">Chiết khấu
                       {Chiet_Khau_Hoa_Don_Phan_Tram }:</td>
                   <td style="text-align:right; font-weight:bold;font-size:11px;">{Chiet_Khau_Hoa_Don}</td>
               </tr>
               <tr>
                   <td style="text-align:right; font-weight:bold;font-size:11px; white-space:nowrap;">Tổng thanh toán:
                   </td>
                   <td style="text-align:right; font-weight:bold;font-size:11px;">{Tong_Cong}</td>
               </tr>
               <tr>
                   <td colspan="2" style="text-align:left; font-style:italic;font-size:11px;">(<em>{Tong_Cong_Bang_Chu}</em>)</td>
               </tr>
               <tr>
                   <td colspan="2" style="text-align:center; font-weight:bold;font-size:11px;">{Ma_QR}</td>
               </tr>
           </tfoot>
       </table>
       <table width="100%" style="margin-top:20px">
           <tbody>
               <tr>
                   <td style="text-align:center; font-style:italic;font-size:11px;">Cảm ơn và hẹn gặp lại!</td>
               </tr>
               <tr>
                   <td style="text-align:center; font-style:italic;font-size:9px;">Powered by ACMAN.</td>
               </tr>
           </tbody>
       </table>
    </div>
    </div>`, type: 'BH', name: 'Khổ A4 - loại 1'
        },
    ];

    billList = [
        { id: 1, name: 'Mẫu bill 01', date: '13-05-2025', isUsed: true },
        { id: 2, name: 'Mẫu bill 02', date: '14-05-2025', isUsed: false },
        { id: 3, name: 'Mẫu bill 03', date: '15-05-2025', isUsed: false },
    ]

    isShowPrintHelp: boolean = false;
    leftColInfoPrint: any = [
        { id: 1, name: '{Logo_DonVi}', value: "Logo đơn vị" },
        { id: 2, name: '{Ten_DonVi}', value: "Tên đơn vị" },
        { id: 3, name: '{DiaChi}', value: "Địa chỉ đơn vị" },
        { id: 3, name: '{PhuongXa}', value: "Phường xã đơn vị" },
        { id: 3, name: '{TinhTP}', value: "Tỉnh thành phố đơn vị" },
        { id: 3, name: '{MST_DonVi}', value: "Mã số thuế đơn vị" },
        { id: 4, name: '{DienThoai}', value: "Điện thoại đơn vị" },
        { id: 5, name: '{Tieu_De_In}', value: "Tiêu đề hóa đơn" },
        { id: 6, name: '{KyHieu}', value: 'Mẫu, ký hiệu hóa đơn' },
        { id: 7, name: '{So_HĐ}', value: 'Số hóa đơn' },
        { id: 8, name: '{Thaythe_Dieuchinh_HD}', value: 'Đánh dấu hóa đơn điều chỉnh hoặc hóa đơn thay thế' },
        { id: 9, name: '{Ten_KH}', value: 'Tên khách hàng' },
        { id: 9, name: '{MST_KH}', value: 'Mã số thuế khách hàng' },
        { id: 10, name: '{DienThoai_KH}', value: 'Số điện thoại khách hàng' },
        { id: 11, name: '{DiaChi_KH}', value: 'Địa chỉ khách hàng' },
        { id: 10, name: '{Diachi_Giaohang}', value: 'Địa chỉ giao hàng' },
        { id: 14, name: '{NhanVien_BH}', value: 'Nhân viên bán hàng' },
        { id: 13, name: '{Phuong_Thuc_Thanh_Toan}', value: 'Phương thức thanh toán' },
    ];

    rightColInfoPrint: any = [
        { id: 1, name: '{STT}', value: "Số thứ tự" },
        { id: 2, name: '{Ten_HangHoa}', value: "Tên hàng hóa" },
        { id: 3, name: '{DVT}', value: "Đơn vị tính" },
        { id: 4, name: '{SL}', value: "Số lượng" },
        { id: 5, name: '{DonGia}', value: "Đơn giá" },
        { id: 6, name: '{ThanhTien}', value: 'Thành tiền' },
        { id: 17, name: '{Thue_Vat}', value: 'Phần trăm thuế trên mặt hàng' },
        { id: 18, name: '{Tien_Thue}', value: 'Tiền thuế trên mặt hàng' },
        { id: 8, name: '{Tong_TienHang}', value: 'Tổng tiền hàng' },
        // { id: 8, name: '{Tong_SL}', value: 'Tổng số lượng' },
        { id: 9, name: '{GiamGia_ChietKhau}', value: 'Giảm giá chiết khấu hóa đơn' },
        { id: 10, name: '{Tile_Vat}', value: 'Phần trăm tiền thuế hóa đơn' },
        { id: 11, name: '{TienThue}', value: 'Tiền thuế hóa đơn' },
        { id: 12, name: '{TongCong}', value: 'Tổng thanh toán' },
        { id: 13, name: '{Tien_KhachTra}', value: 'Tiền khách trả' },
        { id: 14, name: '{Tien_TraLai}', value: 'Tiền trả lại khách' },
        { id: 15, name: '{TongTien_BangChu}', value: 'Tổng tiền bằng chữ' },
        { id: 16, name: '{Ma_QR}', value: 'Mã qrcode' },
        { id: 16, name: '{Gio}', value: 'Giờ' },
        { id: 16, name: '{Ngay}', value: 'Ngày' },
        { id: 16, name: '{Thang}', value: 'Tháng' },
        { id: 16, name: '{Nam}', value: 'Năm' },
    ];
    fns: any = {
        isSearch: true,
        isCreate: true,
        isDetail: true,
        isDelete: true,
        isUpdate: true,
        isSetDefault: true,
    };

    routes = {
        isSearch: '/bill',
        isCreate: '/bill/create',
        isDetail: '/bill/getbyid',
        isDelete: '/bill/delete',
        isUpdate: '/bill/update',
        isSetDefault: '/bill/setdefault',
    };

    constructor(private donViStore: UnitStore, private authStore: AuthStore, private keyGaimStore: KeygaimStore, private messageService: MessageService, private billService: BillService, private billDefaultService: BillDefaultService, private authService: AuthService,
        @Inject(LoadingService) private loadingService: LoadingService
    ) {
        super();
        this.fns = this.authService.checkPermissions(this.routes);
        this.authStore.setTimeout("order");
    }

    async ngOnInit() {

        this.loadTemplate();
        this.keyGaimStore.getConfigQrcodeInfo("QRCODE_INFO")

        $("body").addClass("print-modal");
        let dataForTemp = dataForTemplate[0];
        var currentDonVi = await this.donViStore.loadUnit();
        dataForTemp.DiaChi = currentDonVi?.Data.Dia_chi;
        dataForTemp.PhuongXa = currentDonVi?.Data.QHuyen;
        dataForTemp.TinhTP = currentDonVi?.Data.City;
        dataForTemp.Ten_DonVi = currentDonVi?.Data.Ten_dv;
        dataForTemp.DienThoai = currentDonVi?.Data.Tel;
        dataForTemp.MST_DonVi = currentDonVi?.Data.Ma_so;
        this.dataForTemp = {
            ...dataForTemp,
        };
        CusStorageManager.saveToSessionStorage("donvi", this.dataForTemp)
    }


    loadTemplate() {
        //base on type = 1; Hóa đơn bán hàng ta call api
        this.loadingService.show()
        //lấy form html css rồi append all style k-table and <br /> vào mẫu có sẵn dc guiwr ve tu server
        //ta se show len html
        const request: SearchBillRequest = {
            Keyword: '',
            PageNumber: 1,
            PageSize: 10,
            SortBy: '',
            SortDir: '',
            Status: '',
            type: this.typeTemplateForMain,
            userId: parseInt(this.authService.getUserIdFromToken()!)
        }
        this.billService.getBillByUser(request).pipe(untilDestroyed(this)).subscribe({
            next: async (response) => {
                var defaultBill = response.Data.find((item: any) => item.IsDefault == true);
                this.billsByUserId = response.Data;


                this.currentItemOnSearch = defaultBill != null ? defaultBill : response.Data[0]

                if (response?.Data?.length <= 0) {
                    const iframe = document.getElementById('previewHomeFrame') as HTMLIFrameElement;
                    if (iframe?.contentDocument) {
                        iframe.contentDocument.open();
                        iframe.contentDocument.write('');
                        iframe.contentDocument.close();
                    }
                    this.loadingService.hide()
                } else {

                    await this.loadBill();
                    this.loadingService.hide()
                }


            },
            error: (err) => {
                // _this.notificationService.showToast("Lỗi", "Lưu thất bại", 'error');
                this.loadingService.hide()

            }
        });
    }

    async loadBill() {
        if (this.currentItemOnSearch == null || this.currentItemOnSearch == undefined) {
            return;
        }
        const data = this.currentItemOnSearch?.Content;
        const logoBase64 = this.currentItemOnSearch?.LogoBase64;
        const logoQrBase64 = this.currentItemOnSearch?.LogoQrBase64;
        this.selectedDefault = this.currentItemOnSearch?.Id;

        const content = this.generateHtml(data);


        const fullHtml = `
            <html>
            <head>
            <meta charset="utf-8">
            <style>
            
            html,
            body {
                padding: 0;
                margin: 0;
                height: 100%;
                min-height: 100%;
            }

            body {
                font-size: 12px;
                font-family: Verdana, Geneva, sans-serif;
                margin-top: -1px;
                padding: 1px .2em 0;
                word-wrap: break-word;
                -webkit-nbsp-mode: space;
                -webkit-line-break: after-white-space;
            }

            h1 {
                font-size: 2em;
                margin: .67em 0
            }

            h2 {
                font-size: 1.5em
            }

            h3 {
                font-size: 1.16em
            }

            h4 {
                font-size: 1em
            }

            h5 {
                font-size: .83em
            }

            h6 {
                font-size: .7em
            }

            p {
                margin: 0 0 1em;
            }

            .k-marker {
                display: none;
            }

            .am-paste-container,
            .Apple-style-span {
                position: absolute;
                left: -10000px;
                width: 1px;
                height: 1px;
                overflow: hidden
            }

            ul,
            ol {
                padding-left: 2.5em
            }

            span {
                -ms-high-contrast-adjust: none;
            }

            a {
                color: #00a
            }

            code {
                font-size: 1.23em
            }

            .am-table {
                table-layout: fixed;
                width: 100%;
                border-spacing: 0;
                margin: 0 0 1em;
            }

            .am-table td {
                min-width: 1px;
                padding: .2em .3em;
            }

            .am-table,
            .am-table td {
                outline: 0;
                border: 1px dotted #ccc;
            }

            .am-table p {
                margin: 0;
                padding: 0;
            }

            am\:script {
                display: none;
            }
            </style>
            <script>(function (d, c) { d[c]('header'), d[c]('article'), d[c]('nav'), d[c]('section'), d[c]('footer'); })(document, 'createElement');</script>
            </head>

            <body autocorrect="off" contenteditable="true">
            <style type="text/css">
            .printBox {
                font-family: Arial, sans-serif;
                font-size: 11px;
            }

            table {
                page-break-inside: auto;
                border-collapse: collapse;
            }

            table td {
                word-wrap: break-word;
                word-break: break-all;
            }

            tr {
                page-break-inside: avoid;
                page-break-after: auto
            }

            img {
                max-width: 100%;
                height: auto;
            }
            </style>
            ${content}
            </body>
            </html>
        `;

        // Chèn HTML vào iframe
        const iframe = document.getElementById('mainFrame') as HTMLIFrameElement;
        if (iframe?.contentDocument) {
            iframe.srcdoc = fullHtml;
        }

        //load preview
        await this.loadPreview(data, logoBase64, logoQrBase64);
    }

    async loadPreview(item: any, logoBase64: any, logoQrBase64: any) {
        this.isShowPrintHelp = false;

        if (logoBase64 != null && logoBase64 != undefined && logoBase64 != '') {
            this.dataForTemp = {
                ...this.dataForTemp,
                Logo_Don_Vi: `<img src="${logoBase64}" style="max-width: 150px;" />`,
            }
        }
        if (logoQrBase64 != null && logoQrBase64 != undefined && logoQrBase64 != '') {
            const url = await this.generateQrCode(logoQrBase64);
            this.dataForTemp = {
                ...this.dataForTemp,
                Ma_QR: `<img src="data:image/png;base64, ${url}"  width="128px" heigh="128px;" />`
            }
        }

        const res = this.renderTemplate(item, this.dataForTemp);

        let fullHtml = this.getFormHtml(res);
        const widthStyleTemplate = this.getPreviewStyle(this.currentItemOnSearch);
        const htmlWidth = ` html{
            width: ${widthStyleTemplate.width};
            margin: 0 auto;
     }`
        fullHtml = fullHtml.replace(
            /<style[^>]*>([\s\S]*?)<\/style>/i,
            (match, cssContent) => {
                return `<style>${cssContent}\n${htmlWidth}</style>`;
            }
        );
        // Chèn HTML vào iframe
        const iframe = document.getElementById('previewHomeFrame') as HTMLIFrameElement;

        if (iframe?.contentDocument) {
            iframe.srcdoc = fullHtml;
        }
    }

    generateHtml(item: any) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(item, 'text/html');

        const tables = doc.querySelectorAll('table');

        //add class
        tables.forEach(table => {
            table.classList.add('am-table');
        });

        //add br
        const tds = doc.querySelectorAll('td');

        tds.forEach(td => {
            const br = document.createElement('br');
            br.classList.add('am-br');
            td.appendChild(br);
        });

        return doc.body.innerHTML;
    }

    editBill(bill: any) {
        const userId = parseInt(this.authService.getUserIdFromToken()!);
        const searchRequest: SearchBillRequest = {
            Keyword: '',
            PageNumber: 1,
            PageSize: 10,
            SortBy: '',
            SortDir: '',
            Status: '',
            type: this.typeTemplate,
            userId: userId
        };

        const search$ = this.billDefaultService.getDefaultInvoice(searchRequest);
        const bill$ = this.billService.getBill(bill?.Id, userId);

        forkJoin([search$, bill$]).pipe(untilDestroyed(this)).subscribe({
            next: ([searchResponse, billResponse]) => {

                this.items = {
                    data: searchResponse.Data.Data
                };

                this.item = billResponse.Data; 
                this.isShowModal = !this.isShowModal;
                this.isEditMode = true;
                this.isShowPrintHelp = false;
            },
            error: (err) => {
                console.error('Lỗi khi load dữ liệu:', err);
                // this.notificationService.showToast("Lỗi", "Lấy dữ liệu thất bại", 'error');
            }
        });

    }

    async showModal(isEditMode: boolean) {
        this.isShowPrintHelp = false;
        if (isEditMode) {
            // this.billService.getBill(this.currentItemOnSearch.id, this.userId).subscribe({
            //     next: (response) => {
            //         console.log(response, ' response');  
            //         this.items = {
            //             data: [response.data]
            //         }
            //         this.isShowModal = !this.isShowModal;
            //         this.isEditMode = isEditMode;
            //     },
            //     error: (err) => {
            //         // _this.notificationService.showToast("Lỗi", "Lưu thất bại", 'error');

            //     }
            // });
            const userId = parseInt(this.authService.getUserIdFromToken()!);
            const searchRequest: SearchBillRequest = {
                Keyword: '',
                PageNumber: 1,
                PageSize: 10,
                SortBy: '',
                SortDir: '',
                Status: '',
                type: this.typeTemplate,
                userId: userId
            };


            const search$ = this.billDefaultService.getDefaultInvoice(searchRequest);
            const bill$ = this.billService.getBill(this.currentItemOnSearch.Id, userId);

            forkJoin([search$, bill$]).pipe(untilDestroyed(this)).subscribe({
                next: ([searchResponse, billResponse]) => {

                    this.items = {
                        data: searchResponse.Data.Data
                    };

                    this.item = billResponse.Data;
                    this.selectedItem = searchResponse.Data.Data[2]
                    this.isShowModal = !this.isShowModal;
                    this.isEditMode = isEditMode;
                },
                error: (err) => {
                    console.error('Lỗi khi load dữ liệu:', err);
                    // this.notificationService.showToast("Lỗi", "Lấy dữ liệu thất bại", 'error');
                }
            });
        } else {
            const request: SearchBillRequest = {
                Keyword: '',
                PageNumber: 1,
                PageSize: 10,
                SortBy: '',
                SortDir: '',
                Status: '',
                type: this.typeTemplate,
                userId: parseInt(this.authService.getUserIdFromToken()!)
            }
            this.billDefaultService.getDefaultInvoice(request).pipe(untilDestroyed(this)).subscribe({
                next: (response) => {
                    this.items = {
                        data: response.Data.Data
                    }
                    this.item = response.Data.Data[2]
                    this.selectedItem = response.Data.Data[2]
                    this.isShowModal = !this.isShowModal;
                    this.isEditMode = isEditMode;
                },
                error: (err) => {
                    // _this.notificationService.showToast("Lỗi", "Lưu thất bại", 'error');

                }
            });
            // this.item = {
            //     data: this.printTemplates
            // }
            // console.log(this.item, ' item this');
            // this.isShowModal = !this.isShowModal;
            // this.isEditMode = isEditMode;
        }


    }

    closeModal() {
        this.isShowModal = false;
        this.selectedItem = null;
    }

    private getFormHtml(body: any) {
        return `
   <html>
     <head>
       <style>
         .printBox {
             font-family: Arial, sans-serif;
             font-size: 11px;
         }
         table {
             page-break-inside: auto;
             border-collapse: collapse;
         }
         table td {
             word-wrap: break-word;
             word-break: break-all;
         }
         tr {
             page-break-inside: avoid;
             page-break-after: auto;
         }
         img {
             max-width: 100%;
             height: auto;
         }
       </style>
     </head>
     <body>
       ${body}
     </body>
   </html>
 `;
    }

    handleChangeDefaultBill(event: any) {
        const selectedBill = event.value;
        const currentBill = this.billsByUserId.find((item: any) => item.id == selectedBill);
        this.currentItemOnSearch = currentBill;
        this.loadBill();
    }

    onRowClick(event: any) {
        this.loadingService.show();
        const selectedBill = event.data;
        const currentBill = this.billsByUserId.find((item: any) => item.Id == selectedBill.Id);
        this.currentItemOnSearch = currentBill;

        this.loadBill();
        this.loadingService.hide();
    }

    getPreviewStyle(item: any): any {
        switch (item.pageSize) {
            case '80':
                return {
                    width: '80mm',
                };
            // case 'A5':
            //   return {
            //     width: '148mm', // chuẩn khổ A5
            //   };
            // case 'A4':
            //   return {
            //     width: '210mm', // chuẩn khổ A4
            //   };
            default:
                return {
                    width: '100%',
                };
        }
    }

    ngOnDestroy(): void {
        document.body.classList.remove('print-modal');
    }
    handleDelete() {
        const ids = [this.currentBillId];
        const request = ids
        const req: DeleteBillRequest = {
            billIds: ids,
            onSuccess: () => {
                this.loadTemplate();
                this.messageService.add({
                    severity: 'success',
                    summary: 'Thông báo',
                    detail: 'Xóa thành công',
                    life: notiTime
                });
                this.confirmModal.closeModal();
            },
            onError: (message: any) => {
                // this.getOrderList();
                this.messageService.add({
                    severity: 'error',
                    summary: 'Xóa thất bại',
                    detail: message[0].detail,
                    life: notiTime
                });
            }
        }

        this.billService.deleteBill(request).pipe(untilDestroyed(this)).subscribe({
            next: (response) => {
                if (response.StatusCode == 200) {
                    this.loadTemplate();
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Thông báo',
                        detail: 'Xóa thành công',
                        life: notiTime
                    });
                    this.confirmModal.closeModal();
                } else {
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Xóa thất bại',
                        detail: "Lỗi hệ thống",
                        life: notiTime
                    });
                }
                // this.items = {
                //     data: response.Data.Data
                // }
                // this.item = response.Data.Data[0]
            },
            error: (err) => {
                // _this.notificationService.showToast("Lỗi", "Lưu thất bại", 'error');

            }
        });

    }

    showConfirm(billName: string, billId: string) {
        this.currentNameBill = billName;
        this.currentBillId = billId;
        this.confirmModal.open();
    }


    setDefaultTemplate() {
        this.set();
    }

    async generateQrCode(base64: string) {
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

        this.keyGaimStore.qrcodeInfo$.pipe(untilDestroyed(this)).subscribe(item => {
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
        var pureBase64 = "";
        if (base64 != "" && base64 != null && base64 != undefined) {
            pureBase64 = base64.split(',')[1];
        }
        //gội api generate qrcode here á
        const req: QrcodeRequest = {
            BankBin: bankBin,
            BankCode: bankCode,
            BankAccountNumber: tk_qrcode,
            Description: '',
            TotalAmount: 0,
            LogoBase64: pureBase64,
        }

        const response = await firstValueFrom(this.billService.generateQrcode(req));

        if (response?.StatusCode == 200) {
            return response.Data;
        }
        return "";

    }
    set() {
        if (this.currentItemOnSearch != "" || this.currentItemOnSearch != null) {
            var req: SetDefaultBillRequest = {
                BillId: this.currentItemOnSearch.Id,
                Type: billTypes[0]
            }

            this.billService.setTemplateBill(req).pipe(untilDestroyed(this)).subscribe({
                next: (response) => {
                    if (response.StatusCode == 200) {
                        this.loadTemplate();
                    }
                },
                error: (err) => {
                    // _this.notificationService.showToast("Lỗi", "Lưu thất bại", 'error');
                }
            });
        }
    }

    showPrintHelp() {
        this.isShowPrintHelp = !this.isShowPrintHelp;
        if (this.isShowPrintHelp == true) {
            $(".modal").addClass("printhelp");
        }
        else {
            $(".modal").removeClass("printhelp");
        }
    }
}
