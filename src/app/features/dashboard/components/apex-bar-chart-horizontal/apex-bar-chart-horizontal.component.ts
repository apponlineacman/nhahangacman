import { NgIf } from '@angular/common';
import { Component, HostListener, Inject, OnInit, ViewChild } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { formatNumberInChart } from '@shared/utils/utils';
import { ReportSaleRequest } from 'app/core/models/request/dashboard/report-sale-request';
import { LoadingService } from 'app/core/services/loading.service';
import { DashboardStore } from 'app/core/stores/dashboard.store';
import { LayoutStore } from 'app/core/stores/layout.store';
import { NgApexchartsModule } from 'ng-apexcharts';

import {
  ApexAxisChartSeries,
  ApexChart,
  ChartComponent,
  ApexDataLabels,
  ApexPlotOptions, ApexLegend,
  ApexStroke, ApexFill,
  ApexTooltip
} from "ng-apexcharts";
import { combineLatest, Observable } from 'rxjs';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  yaxis: any;
  xaxis: any;
  fill: ApexFill;
  tooltip: ApexTooltip;
  stroke: ApexStroke;
  legend: ApexLegend;
};

@UntilDestroy()
@Component({
  selector: 'app-apex-bar-chart-horizontal',
  imports: [NgApexchartsModule, NgIf],
  templateUrl: './apex-bar-chart-horizontal.component.html',
  styleUrl: './apex-bar-chart-horizontal.component.css'
})
export class ApexBarChartHorizontalComponent implements OnInit {
  public chartOptions: Partial<ChartOptions>;
  @ViewChild('chart') chart!: ChartComponent;

  dataDashboardVm$: Observable<any>;
  barChartLabels: any = [];
  data: any = [];
  type: string = "2";
  constructor(
    private dashboardStore: DashboardStore,
    private layoutStore: LayoutStore,
    @Inject(LoadingService) private loadingService: LoadingService
  ) {

    this.dataDashboardVm$ = this.dashboardStore.dataDashboardVm$;

    this.chartOptions = {
      series: [
        {
          name: "Doanh số",
          data: this.data
        },
      ],
      chart: {
        type: "bar",
        height: 350,
        toolbar: {
          show: false
        },
      },
      plotOptions: {
        bar: {
          horizontal: true,
          columnWidth: "50%",
          borderRadius: 7
        }
      },
      dataLabels: {
        enabled: false
      },

      stroke: {
        show: true,
        width: 2,
        colors: ["transparent"]
      },

      xaxis: {
        labels: {
          formatter: (value: number) => formatNumberInChart(value)
        }
      },

      yaxis: {

        labels: {
          formatter: function (value: number) {
            return formatNumberInChart(value);
          }
        }
      },
      fill: {
        opacity: 1
      },
      tooltip: {
        y: {
          formatter: function (value: number) {
            return formatNumberInChart(value);
          }
        }
      }
    };
  }

  ngOnInit(): void {
    // this.subscribeFilter();
    // this.handleChangeChart();
    this.subscribeFilter();
    this.handleUpdateChart();
    this.resizeSideBar();
  }

  getReportSale(type: string = "dd/MM/yyyy", byMonth: string = "today") {

    this.loadingService.show();
    const reportSale: ReportSaleRequest = {
      Format: 'json',
      IsDashboard: true,
      ViewType: 'PuchaseDate',
      Filter: JSON.stringify({
        Language: 'vi-VN',
        TimeType: type,
        TimeRange: byMonth,
        timeStamp: '2025-06-23',
        WarehouseIds: null
      })
    }

    this.dashboardStore.getReportSale(reportSale);

    this.loadingService.hide();
  }

  handleUpdateChart() {

    this.dashboardStore.getDataSale$.pipe(untilDestroyed(this)).subscribe(item => {

      this.data = [];
      this.barChartLabels = [];

      if (item.length > 0) {
        for (let i = 0; i < item.length; i++) {
          this.barChartLabels.push(item[i].Subject);
          this.data.push(item[i].Total);
        }


        this.chartOptions.series = [
          {
            name: "Doanh số",
            data: this.data
          }
        ];

        this.chartOptions.xaxis = {
          labels: {
            formatter: (value: number) => formatNumberInChart(value)
          },
          categories: this.barChartLabels
        };

      }
    })
  }

  subscribeFilter() {
    combineLatest([
      this.dashboardStore.getFilterSaleByType$,
      this.dashboardStore.getFilterSaleByMonth$
    ]).pipe(untilDestroyed(this)).subscribe(([type, month]) => {
      this.type = month;

      this.getReportSale(type, month);
    });
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    if (this.chart) {
      this.handleUpdateChart();
    }
  }

  resizeSideBar() {
    this.layoutStore.isInactiveMenuDesktop$.pipe(untilDestroyed(this)).subscribe(item => {

      this.chart?.updateOptions({ chart: { width: undefined } });

      setTimeout(() => {
        this.resizeChart();
      }, 200);
    })
  }


  resizeChart() {
    if (this.chart) {
      this.chart.updateOptions({
        chart: {
          width: '100%'
        }
      });
    }
  }
  // getTopProduct(type: string = "", filter: string = "today") {
  //   this.loadingService.show();

  //   const reportSale: ReportSaleRequest = {
  //     Format: 'json',
  //     IsDashboard: true,
  //     ViewType: 'ProductBySale',
  //     Type: type,
  //     Filter: JSON.stringify({
  //       Language: 'vi-VN',
  //       TimeType: 'dd/MM/yyyy',
  //       TimeRange: filter,
  //       timeStamp: '2025-06-23',
  //       WarehouseIds: null
  //     })
  //   }

  //   this.dashboardStore.getReportTopProduct(reportSale);
  //   this.loadingService.hide();
  // }

  // handleChangeChart() {
  //   this.dashboardStore.getDataTopProduct$.subscribe(item => {
  //     this.barChartLabels = [];
  //     this.data = []
  //     if (item.length > 0) {
  //       for (let i = 0; i < item.length; i++) {
  //         this.barChartLabels.push(item[i].Subject);
  //         this.data.push(item[i].Value);
  //       }

  //       this.chartOptions.series = [
  //         {
  //           name: this.type == "1" ? "Số lượng" : "Doanh thu",
  //           data: this.data
  //         }
  //       ];

  //       this.chartOptions.xaxis = {
  //         categories: this.barChartLabels
  //       };

  //     }
  //   })
  // }
  // subscribeFilter() {
  //   combineLatest([
  //     this.dashboardStore.getFilterTopProductByType$,
  //     this.dashboardStore.getFilterTopProductByMonth$
  //   ]).subscribe(([type, month]) => {
  //     this.type = type;
  //     this.getTopProduct(type, month);
  //   });
  // }
}
