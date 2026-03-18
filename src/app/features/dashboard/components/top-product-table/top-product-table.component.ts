import { AsyncPipe, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { TableConfig } from '@hello_nam/ui-sdk';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AmTableComponent_,  } from '@shared/components/table/am-table/am-table.component';
import { ReportSaleRequest } from 'app/core/models/request/dashboard/report-sale-request';
import { DashboardStore } from 'app/core/stores/dashboard.store';
import { combineLatest, Observable } from 'rxjs';

@UntilDestroy()
@Component({
  selector: 'app-top-product-table',
  imports: [AmTableComponent_, NgIf, AsyncPipe],
  templateUrl: './top-product-table.component.html',
  styleUrl: './top-product-table.component.css'
})
export class TopProductTableComponent implements OnInit {
  dataDashboardVm$: Observable<any>;
  page = 1;
  pageSize = 10;
  columns: any = [

  ]
  tableConfig: TableConfig = {

  };

  constructor(private dashboardStore: DashboardStore) {
    this.dataDashboardVm$ = this.dashboardStore.dataDashboardVm$;
    this.subscribeFilter();
  }

  ngOnInit(): void {
    // this.loadConfigs(1);
    this.subscribeFilter();
  }

  getTopProduct(type: string = "", filter: string = "today") {

    const reportSale: ReportSaleRequest = {
      Format: 'json',
      IsDashboard: true,
      ViewType: 'ProductBySale',
      Type: type,
      Filter: JSON.stringify({
        Language: 'vi-VN',
        TimeType: 'dd/MM/yyyy',
        TimeRange: filter,
        timeStamp: '2025-06-23',
        WarehouseIds: null
      })
    }

    
    this.dashboardStore.getReportTopProduct(reportSale);
  }

  loadConfigs(type: number) {
    const defaultColumns = [
      { id: 5, title: 'Tên sản phẩm', isShow: true, className: '', field: 'Subject' },
      { id: 4, title: `${(type == 1) ? "Số lượng" : "Thành tiền"}`, isShow: true, className: 'whitespace-nowrap', field: 'Value', type: `${(type == 1) ? "number-sl" : "money"}` },
    ];

    this.columns = defaultColumns;
    this.tableConfig = {
      isSortIconColumn: false,
      isCheckbox: false,
      columns: this.columns,
      isCaption: false,
      tableStyle: {
        'min-width': '300px',
      },
      showGridlines: false
    }

  }

  subscribeFilter() {
    combineLatest([
      this.dashboardStore.getFilterTopProductByType$,
      this.dashboardStore.getFilterTopProductByMonth$
    ]).pipe(untilDestroyed(this)).subscribe(([type, month]) => {
      
      this.loadConfigs(type);
      this.getTopProduct(type, month);
    });
  }
}
