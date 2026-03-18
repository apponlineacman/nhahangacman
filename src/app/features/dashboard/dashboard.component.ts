import { Component, Inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastModule } from 'primeng/toast';
import { AmSelectComponent } from '@hello_nam/ui-sdk';
import { DashboardStore } from 'app/core/stores/dashboard.store';
import { LoadingService } from 'app/core/services/loading.service';
import { CountSaleRequest } from 'app/core/models/request/dashboard/count-sale-request';
import { Observable } from 'rxjs';
import { AsyncPipe, NgClass, NgIf } from '@angular/common';
import { formatDateYYYYmmDD, getKeyStorage } from '@shared/utils/utils';
import { ApexBarChartComponent } from './components/apex-bar-chart/apex-bar-chart.component';
import { ApexBarChartHorizontalComponent } from './components/apex-bar-chart-horizontal/apex-bar-chart-horizontal.component';
import { TopProductTableComponent } from './components/top-product-table/top-product-table.component';
import { AuthService } from 'app/core/services/api/auth.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AuthStore } from 'app/core/stores/auth.store';
import { KeygaimStore } from 'app/core/stores/keygaim.store';
import { CusStorageManager } from 'app/core/services/storage.service';
import { FormatCurrencyPipe } from 'app/core/pipes/format-currency.pipe';
import { PopupBanquyenComponent } from "./components/popup-banquyen/popup-banquyen.component";

@UntilDestroy()
@Component({
  selector: 'app-dashboard',
  imports: [
    ToastModule,
    AmSelectComponent,
    NgIf,
    FormatCurrencyPipe,
    AsyncPipe,
    ApexBarChartComponent,
    NgClass,
    ApexBarChartHorizontalComponent,
    TopProductTableComponent,
    PopupBanquyenComponent,

  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  dataDashboardVm$: Observable<any>;
  dataKeygaim$: Observable<any>;
  totalAmount: any = "0";
  options: any = [
    { id: 1, name: 'Theo số lượng', value: 1 },
    { id: 2, name: 'Theo doanh thu', value: 0 },
  ]

  currentFilterSaleActive: string = '1';
  filterSaleByType: any = [
    { id: 1, name: 'Theo ngày', value: 'dd/MM/yyyy' },
    { id: 2, name: 'Theo thứ', value: 'dd' },
  ]

  optionsMonth: any = [
    { id: 1, name: 'Hôm nay', value: 'today' },
    { id: 2, name: 'Hôm qua', value: 'yesterday' },
    { id: 4, name: 'Tuần này', value: 'thisweek' },
    { id: 3, name: 'Tháng này', value: 'thismonth' },
    { id: 4, name: 'Năm nay', value: 'thisyear' },
  ]

  optionsFilter: any = [
    { id: 1, name: 'Hôm nay', value: 'today' },
    // { id: 2, name: 'Hôm qua', value: 'yesterday' },
    { id: 4, name: 'Tuần này', value: 'thisweek' },
    { id: 3, name: 'Tháng này', value: 'thismonth' },
    { id: 3, name: 'Quý này', value: 'thisquarter' },
    { id: 3, name: 'Năm nay', value: 'thisyear' },
    // { id: 4, name: 'Năm nay', value: 'thisyear' },
  ]

  currentFilterByMonth = this.optionsMonth[0];
  currentFilterSaleByMonth = this.optionsMonth[0];

  currentFilterType = this.options[0];

  currentFilter = this.optionsFilter[0];

  selectedFilter = this.optionsFilter[0].value;
  isMobile: boolean = false;
  isVisible: boolean = false;
  fns: any = {
    isSearch: true,
    isChartAmount: true,
    isTopProduct: true,
  };

  routes = {
    isSearch: '/dashboard',
    isChartAmount: '/dashboard/chartsale',
    isTopProduct: '/dashboard/chartproduct',
  };

  constructor(
    private dashboardStore: DashboardStore,
    private router: Router,
    private authStore: AuthStore,
    private authService: AuthService,
    @Inject(LoadingService) private loadingService: LoadingService,
    private keygaimStore: KeygaimStore
  ) {
    this.dashboardStore.changeFilterTopProductByMonth("today");
    this.dashboardStore.setFilterByMonth("today");

    this.dataDashboardVm$ = this.dashboardStore.dataDashboardVm$;
    this.dataKeygaim$ = this.keygaimStore.dataKeygaimVm$;
    this.fns = this.authService.checkPermissions(this.routes);
    this.isMobile = window.innerWidth <= 768;
    this.authStore.setFieldStore({ key: 'loading', data: false });
    this.authStore.setTimeout("order");
    this.keygaimStore.getConfigPhienBan("PHIENBAN");
    this.keygaimStore.getConfigMtt("SUDUNG_MAYTT");
    this.keygaimStore.getConfigMauKyHieu("MAUKIHIEU_HOADON");
  }

  ngOnInit(): void {
    this.initSale();
    this.getTotalDataSale();

    this.keygaimStore.mauKiHieu$.pipe(untilDestroyed(this)).subscribe(item => {
      if (item) {
        var mau = getKeyStorage()?.mauHd;
        let mauHd = CusStorageManager.saveToSessionStorage(`${mau}`, item);
      }
    });

    var dataBanquyen = CusStorageManager.getFromSessionStorage("banquyen");
    if (dataBanquyen != null && dataBanquyen != undefined) {
      this.isVisible = true;
    }
  }

  handle() {

  }

  onChangeTopProductByType($event: any) {
    this.dashboardStore.changeFilterTopProductByType($event.value);

  }

  onChangeSaleByMonth($event: any) {
    this.dashboardStore.setFilterByMonth($event.value);

  }

  onChangeTopProductByMonth($event: any) {
    this.dashboardStore.changeFilterTopProductByMonth($event.value);

  }

  handleChangeType(item: any) {
    this.dashboardStore.setFilterByType(item.value);
    this.currentFilterSaleActive = item.id;
  }

  getTotalDataSale() {
    this.dashboardStore.getDataSale$.pipe(untilDestroyed(this)).subscribe(item => {
      const totalSum = item.reduce((sum: any, item: any) => sum + item.Total, 0);
      this.totalAmount = totalSum;
    })
  }

  initSale() {
    this.loadingService.show();

    const from = new Date();
    const to = new Date();
    to.setDate(from.getDate() + 1);

    const countSaleRequest: CountSaleRequest = {
      PurchaseDateFrom: formatDateYYYYmmDD(from),
      PurchaseDateTo: formatDateYYYYmmDD(to),
      Month: (from.getMonth() + 1).toString()
    }

    this.dashboardStore.getTotalInvoiceInDay(countSaleRequest);
    this.loadingService.hide();
  }

  onChangeFilter($event: any) {
    this.selectedFilter = $event.value;
    this.dashboardStore.changeFilterTopProductByMonth($event.value);
    this.dashboardStore.setFilterByMonth($event.value);
  }

  onHide($event: any) {
    this.isVisible = false;
    CusStorageManager.removeFromSessionStorage("banquyen")
  }
}