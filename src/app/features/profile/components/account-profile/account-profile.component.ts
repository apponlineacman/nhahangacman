import { AsyncPipe, NgIf } from '@angular/common';
import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AmButtonComponent } from '@hello_nam/ui-sdk';
import { AmDialogComponent } from '@hello_nam/ui-sdk';
import { AmInputControlComponent } from '@hello_nam/ui-sdk';
import { UtilService } from 'app/core/services/util.service';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { MessageService } from 'primeng/api';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { Select, SelectModule } from 'primeng/select';
import { firstValueFrom, Observable } from 'rxjs';
import { HddtStore } from 'app/core/stores/hddt.store';
import { formatDate, formatDateddmmyyy, generateYears, notiTime } from '@shared/utils/utils';
import { ConfirmModalComponent } from '@shared/features/sales/confirm-modal/confirm-modal.component';
import { AmTextareaControlComponent } from '@hello_nam/ui-sdk';
import { TKStore } from 'app/core/stores/tk.store';
import { UnitStore } from 'app/core/stores/unit.store';
import { provincesData } from 'app/core/constant/constant';
import { DaiDienUpdateReq, DonviUpdateReq, UpdateDaiDienRequest, UpdateDonviRequest } from 'app/core/models/request/donvi/create-donvi-request';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TabsModule } from 'primeng/tabs';
import { RadioButtonModule } from 'primeng/radiobutton';
import { BillService } from 'app/core/services/api/bill.service';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputTextModule } from 'primeng/inputtext';
import { DatePickerModule } from 'primeng/datepicker';
import { QrcodeRequest } from 'app/core/models/request/bill/create-bill-request';
import { ToastModule } from 'primeng/toast';
@UntilDestroy()
@Component({
  selector: 'app-account-profile',
  imports: [ToastModule, DatePickerModule, SelectModule, RadioButtonModule, TabsModule, AmDialogComponent, ConfirmModalComponent, AmTextareaControlComponent, IconFieldModule, NgIf, InputIconModule, NgIf, AsyncPipe, SelectModule, IconFieldModule, AmButtonComponent, AmInputControlComponent, ReactiveFormsModule, FormsModule],
  templateUrl: './account-profile.component.html',
  styleUrl: './account-profile.component.css'
})
export class AccountProfileComponent {
  @ViewChild('confirmModal') confirmModal!: ConfirmModalComponent;
  @ViewChild('confirm') confirm!: ConfirmModalComponent;
  @Input() isVisible: boolean = false;
  @Output() onClose = new EventEmitter<void>();
  @Output() onSearchData = new EventEmitter<void>();
  @Input() headerTitle: string = "";
  content: string = "Bạn có chắc chắn muốn thêm khách hàng này không?";
  contentTab: string = "Bạn có chắc chắn muốn cập nhật thông tin người đại diện pháp luật không?";

  profileForm: FormGroup;
  daiDienForm: FormGroup;
  dataKeyGaimVm$: Observable<any>;
  status: string = '';
  isVisibleV1: boolean = false;
  provinces: any;
  dialogStyle = {
    width: '55rem'
  }
  error: string = "";
  years: any;
  currentYear: any;
  banksList: any;
  imageUrl: any;
  currentBank: any;

  constructor(
    private fb: FormBuilder,
    private keygaimStore: KeygaimStore,
    private utilService: UtilService,
    private messageService: MessageService,
    private hddtStore: HddtStore,
    private tkStore: TKStore,
    private donviStore: UnitStore,
    private billService: BillService
  ) {

    this.getDefaultYear();

    this.profileForm = this.fb.group({
      mst: ["", [Validators.required, Validators.pattern(/^(?:\d{10}|\d{12}|\d{10}-\d{3})$/)]],
      namTc: [this.currentYear, Validators.required],
      tenDv: ["", [Validators.required]],
      diaChi: ["", Validators.required],
      quanHuyen: [""],
      city: [""],
      dienthoai: ["", [Validators.required, Validators.pattern(/^\d{10}$/)]],
      email: ["", [Validators.required, Validators.pattern("^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\\.[a-zA-Z0-9-]+)*$")]],
      giamdoc: ["", Validators.required],
      website: [""],
      macqtql: ["", Validators.required],
      tencqt: ["", Validators.required]
    });

    this.daiDienForm = this.fb.group({
      tenDaiDien: ["", Validators.required],
      sdtDaiDien: ["", [Validators.required, Validators.pattern(/^\d{10}$/)]],
      cccdDaiDien: ["", [Validators.required, Validators.pattern(/^\d{12}$/)]],
      hochieuDaiDien: ["", Validators.required],
      quoctich: ["", Validators.required],
      ngaySinh: [null, Validators.required],
      sexDaiDien: ["1", Validators.required],

      tenchuTk: [""],
      tenNh: [""],
      soTk: [""]


    })
    this.detail();
    this.provinces = provincesData;
    this.dataKeyGaimVm$ = this.keygaimStore.dataKeygaimVm$;
    this.keygaimStore.getInforRepresent("TEN_DAIDIEN_PL");

  }

  async ngOnInit() {

    this.getYears();
    var banks = await firstValueFrom(this.billService.getBanks());
    this.banksList = banks.Data;
    this.donviStore.info$.pipe(untilDestroyed(this)).subscribe(item => {
      this.profileForm = this.fb.group({
        mst: [item != null ? item.Ma_so : "", [Validators.required, Validators.pattern(/^(?:\d{10}|\d{12}|\d{10}-\d{3})$/)]],
        namTc: [{ value: item != null ? item.Nam_tc : "", disabled: true }, Validators.required,],
        tenDv: [item != null ? item.Ten_dv : "", [Validators.required]],
        diaChi: [item != null ? item.Dia_chi : "", Validators.required],

        quanHuyen: [item != null ? item.QHuyen : ""],
        city: [item != null ? item.City : ""],

        dienthoai: [item != null ? item.Tel : "", [Validators.required, Validators.pattern(/^\d{10}$/)]],
        email: [item != null ? item.Email : "", [Validators.required, Validators.pattern("^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\\.[a-zA-Z0-9-]+)*$")]],
        giamdoc: [item != null ? item.Giamdoc : "", Validators.required],
        website: [item != null ? item.WEBSITE : ""],
        macqtql: [item != null ? this.getMcqt(item.Cqthue, "Ma") : "", Validators.required],
        tencqt: [item != null ? this.getMcqt(item.Cqthue, "Ten") : "", Validators.required],
        id: [item != null ? item.ID : ""],
      });
    })

    this.keygaimStore.inforRepresent$.pipe(untilDestroyed(this)).subscribe(async (item) => {
      if (item) {
        if (item?.NH_QRCODE) {
          var binCode = item?.NH_QRCODE?.split('-')[1].trim();
          if (binCode != "undefined" && binCode != undefined && binCode != null && binCode != null) {
            var currentBank = this.banksList?.filter((x: any) => x.shortName == binCode);
            currentBank = currentBank[0];

          } else {
            currentBank = null;
          }
        }

        this.daiDienForm = this.fb.group({
          tenDaiDien: [item != null ? item.TEN_DAIDIEN_PL : "", Validators.required],
          sdtDaiDien: [{ value: item != null ? item.TEL_DAIDIEN_PL : "", disabled: false }, [Validators.required, Validators.pattern(/^\d{10}$/)]],
          cccdDaiDien: [item != null ? item.CCCD_DAIDIEN_PL : "", [Validators.required, Validators.pattern(/^\d{12}$/)]],
          hochieuDaiDien: [item != null ? item.HOCHIEU_DAIDIEN_PL : ""],

          quoctich: [item != null ? item.QUOCTICH_DAIDIEN_PL : ""],
          ngaySinh: [item != null ? item.NGAYSINH_DAIDIEN_PL : "", Validators.required],

          sexDaiDien: [item != null ? item.SEX_DAIDIEN_PL : "", Validators.required],
          tenchuTk: [item != null ? item.TEN_TK_QRCODE : ""],
          tenNh: [item != null ? currentBank : ""],
          soTk: [item != null ? item.TK_QRCODE : ""],
        });
        if (currentBank != null && item?.NH_QRCODE != "" && item?.TK_QRCODE != "" && item?.NH_QRCODE != undefined && item?.NH_QRCODE != null) {
          var qrCode = await this.generateQrCode(currentBank, item?.TK_QRCODE);
          this.imageUrl = `data:image/png;base64, ${qrCode}`;
        }

      }
    })

  }

  onHide(event: any) {
    this.onClose.emit(event);
  }

  closeModal(event: any) {
    this.onClose.emit(event);
  }

  async generateQr($event: any) {

    var qrcode = await this.generateQrCode(this.daiDienForm.value?.tenNh, this.daiDienForm.value.soTk);
    this.imageUrl = "";
    this.imageUrl = `data:image/png;base64, ${qrcode}`;
  }

  async onChangeBank($event: any) {
    if (this.daiDienForm.value.soTk != "") {

      var qrcode = await this.generateQrCode(this.daiDienForm.value?.tenNh, this.daiDienForm.value.soTk);
      this.imageUrl = "";
      this.imageUrl = `data:image/png;base64, ${qrcode}`;
    }
  }

  onSubmit() {
    if (this.profileForm.invalid) {
      this.utilService.validateAllFields(this.profileForm);
      return;
    }

    var form = this.profileForm;
    if (form.value.id != "") {
      const request: UpdateDonviRequest =
      {
        Id: form.value.id,
        Ten_dv: form.value.tenDv,
        Ma_so: form.value.mst,
        Nam_tc: new Date().getFullYear(),
        DiaChi: form.value.diaChi,
        QHuyen: form.value.quanHuyen,
        City: form.value.city,
        Tel: form.value.dienthoai,
        Email: form.value.email,
        NguoiKyBaoCao: form.value.giamdoc,
        Website: form.value.website,
        MaCoQuanThueQL: form.value.macqtql,
        TenCoQuanThueQL: form.value.tencqt,
      };


      const req: DonviUpdateReq = {
        req: request,
        onSuccess: (errorMessage: any) => {
          this.messageService.add({
            severity: errorMessage[0].severity,
            summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
            detail: errorMessage[0].detail,
            life: notiTime
          });

          if (errorMessage[0].severity != "error") {
            var event: any = false;
            // this.onClose.emit(event);
            this.hddtStore.setHddtInfo(null);
          }
          this.confirmModal.closeModal();
          this.onSearchData.emit();
        }
      }

      this.donviStore.updateUnit(req);

    }
    // else {
    //   const request: CreateCustomerRequest =
    //   {
    //     MA_VT: form.value.maKh,
    //     NHOM: form.value.nhom,
    //     TEN_VT: form.value.tenKh,
    //     MST: form.value.mstKh,
    //     TEL: form.value.phoneKh,
    //     DIACHI: form.value.addressKh,
    //     EMAIL: form.value.emailKh,
    //     CCCD: form.value.cccdKh,
    //     MDVQHNSach: form.value.madvqhns,
    //     LIENHE: form.value.representative
    //   };

    //   const req: CreateCustomerReq = {
    //     req: request,
    //     onSuccess: (errorMessage: any) => {
    //       this.messageService.add({
    //         severity: errorMessage[0].severity,
    //         summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
    //         detail: errorMessage[0].detail,
    //         life: 1300
    //       });
    //       if (errorMessage[0].severity != 'error') {
    //         var event: any = false;
    //         this.onClose.emit(event);
    //         this.profileForm.reset();
    //         this.hddtStore.setHddtInfo(null);
    //       }
    //       this.confirmModal.closeModal();
    //       this.onSearchData.emit();


    //     }
    //   }
    // }
  }

  hasErrorInput(controlName: string, errorName: string): boolean {
    const control = this.profileForm.get(controlName);
    if (control == null) {
      return false;
    }

    return (control.dirty || control.touched) && control.hasError(errorName);
  }

  hasErrorInputDaiDien(controlName: string, errorName: string): boolean {
    const control = this.daiDienForm.get(controlName);
    if (control == null) {
      return false;
    }

    return (control.dirty || control.touched) && control.hasError(errorName);
  }

  onAddData() { }

  openModal() {
    if (this.profileForm.invalid) {
      this.utilService.validateAllFields(this.profileForm);
      return;
    }
    if (this.profileForm.value.id != "") {
      this.content = "Bạn có chắc chắn muốn cập nhật thông tin đơn vị không?";
    } else {
      this.content = "Bạn có chắc chắn muốn thêm mới thông tin đơn vị này không?";
    }
    this.confirmModal.open();
  }

  onSearch(field: string) {
    const taxtCode = this.profileForm.get(field)?.value;

    if (!taxtCode || taxtCode.trim() === "") {
      return;
    }

    this.hddtStore.getDetail(taxtCode);

    this.hddtStore.info$.pipe(untilDestroyed(this)).subscribe(item => {

      if (item != null && item?.mst == null) {
        this.error = "Không có dữ liệu"
      }

      if (item?.mst != null) {
        const address = item?.dctsdchi + ", " + (item?.dctstxa != "" ? item?.dctstxa : item?.dctsxaten) + ", " + (item?.dctstinh != "" ? item?.dctstinh : item?.dctstinhten)

        this.profileForm.get('tenDv')?.setValue(item.tennnt);
        this.profileForm.get('diaChi')?.setValue(address);
        this.profileForm.get('macqtql')?.setValue(item.macqt);
        this.profileForm.get('tencqt')?.setValue(item.tencqt);
        this.profileForm.get('quanHuyen')?.setValue((item.dctstxa != '' ? item.dctstxa : item.dctsxaten))
        this.error = '';
      }
    })
  }

  getYears() {
    this.tkStore.getFinanceYears();
    this.tkStore.data$.pipe(untilDestroyed(this)).subscribe(item => {
      this.years = generateYears(item);
    });
  }

  detail() {
    this.donviStore.getDetailUnit();
    this.isVisible = true;
  }

  getMcqt(item: string, type: string) {
    if (item != '' || item != null) {
      var data = item.split("-");
      if (type == "Ma") {
        return data[0].trim();
      } else if (type == "Ten") {
        return data[1].trim();
      }
    }
    return "";
  }

  getDefaultYear() {
    var date = new Date();
    this.currentYear = { id: 1, name: date.getFullYear(), value: date.getFullYear() };
  }

  async generateQrCode(bank: any, tkqrcode: string) {
    var bankCode = '';
    let bankData: any = []
    let tkQrcode: any;

    const respo = await firstValueFrom(this.billService.getBanks());
    bankData = respo.Data;
    bankCode = "";

    bankCode = bank?.code;
    tkQrcode = tkqrcode;

    // this.keyGaimStore.qrcodeInfo$.pipe(untilDestroyed(this)).subscribe(item => {
    //   if (item?.TK_QRCODE != '' && item?.TK_QRCODE != undefined) {
    //     tk_qrcode = item?.TK_QRCODE
    //   }
    //   if (item?.NH_QRCODE != '' && item?.NH_QRCODE != undefined) {
    //     nh_qrcode = item?.NH_QRCODE;
    //   }
    //   if (item?.TEN_TK_QRCODE != '' && item?.TEN_TK_QRCODE != undefined) {
    //     ten_tkqrcode = item?.TEN_TK_QRCODE;
    //   }
    // })

    //gội api generate qrcode here á
    const req: QrcodeRequest = {
      BankBin: bank?.bin,
      BankCode: bankCode,
      BankAccountNumber: tkQrcode,
      Description: '',
      TotalAmount: 0,
      LogoBase64: "",
    }

    const response = await firstValueFrom(this.billService.generateQrcode(req));

    if (response?.StatusCode == 200) {
      return response.Data;
    }
    return "";

  }

  onSb() {
    if (this.daiDienForm.invalid) {
      this.utilService.validateAllFields(this.daiDienForm);
      return;
    }

    var form = this.daiDienForm;
    const request: UpdateDaiDienRequest =
    {
      TEN_DAIDIEN_PL: form.value.tenDaiDien,
      TEL_DAIDIEN_PL: form.value.sdtDaiDien,
      CCCD_DAIDIEN_PL: form.value.cccdDaiDien,
      HOCHIEU_DAIDIEN_PL: form.value.hochieuDaiDien,
      QUOCTICH_DAIDIEN_PL: form.value.quoctich,
      NGAYSINH_DAIDIEN_PL: formatDateddmmyyy(form.value.ngaySinh),
      SEX_DAIDIEN_PL: form.value.sexDaiDien,
      TEN_TK_QRCODE: form.value.tenchuTk,
      NH_QRCODE: form.value.tenNh?.bin + " - " + form.value.tenNh?.shortName,
      TK_QRCODE: form.value.soTk
    };


    const req: DaiDienUpdateReq = {
      req: request,
      onSuccess: (errorMessage: any) => {
        this.messageService.add({
          severity: errorMessage[0].severity,
          summary: errorMessage[0].severity === 'error' ? 'Thất bại' : 'Thông báo',
          detail: errorMessage[0].detail,
          life: notiTime
        });

        if (errorMessage[0].severity != "error") {
          var event: any = false;
          // this.onClose.emit(event);
          this.hddtStore.setHddtInfo(null);
        }
        this.confirm.closeModal();
        this.onSearchData.emit();
      }
    }

    this.keygaimStore.updateInfor(req);
  }
  openModalTab() {
    if (this.daiDienForm.invalid) {
      this.utilService.validateAllFields(this.daiDienForm);
      return;
    }
    this.confirm.open();

  }
}
