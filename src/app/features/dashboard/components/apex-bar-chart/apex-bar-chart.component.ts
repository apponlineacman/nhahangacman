import { NgIf } from '@angular/common';
import { Component, HostListener, Inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { formatNumberInChart, formatNumberInChartShow } from '@shared/utils/utils';
import { ReportSaleRequest } from 'app/core/models/request/dashboard/report-sale-request';
import { LoadingService } from 'app/core/services/loading.service';
import { DashboardStore } from 'app/core/stores/dashboard.store';
import { LayoutStore } from 'app/core/stores/layout.store';
import { ApexResponsive, NgApexchartsModule } from 'ng-apexcharts';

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
declare var $: any;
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
  responsive: ApexResponsive[]
};

@UntilDestroy()
@Component({
  selector: 'app-apex-bar-chart',
  imports: [NgApexchartsModule, NgIf],
  templateUrl: './apex-bar-chart.component.html',
  styleUrl: './apex-bar-chart.component.css'
})
export class ApexBarChartComponent implements OnInit {
  @ViewChild('chart') chart!: ChartComponent;
  // @ViewChild('chart', { static: false }) chartRef: any;
  type: any;
  public chartOptions!: Partial<ChartOptions>;
  dataDashboardVm$: Observable<any>;
  data: any = [];
  barChartLabels = ['January', 'February', 'March', 'April', 'May', 'June'];

  constructor(
    private dashboardStore: DashboardStore,
    private layoutStore: LayoutStore,
    private router: Router,
    @Inject(LoadingService) private loadingService: LoadingService

  ) {

    this.dataDashboardVm$ = this.dashboardStore.dataDashboardVm$;

    this.initChart();

  }

  initChart() {

    this.chartOptions = {
      series: [
        {
          name: "Doanh số",
          data: this.data
        },
      ],
      chart: {
        type: "bar",
        toolbar: {
          show: false
        },
        height: 350,
        width: undefined
      },

      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: "50%",
          borderRadius: 7,
        },
      },

      dataLabels: {
        enabled: false,
        // formatter: function (value: number) {
        //   return formatNumberInChart(value);
        // }
      },

      stroke: {
        show: true,
        width: 2,
        colors: ["transparent"]
      },

      xaxis: {
        categories: this.barChartLabels,

      },
      yaxis: {
        title: {
          // text: "đ (Đồng)"
        },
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
          formatter: function (val) {
            return formatNumberInChartShow(val);
          }
        }
      },

      responsive:
        [
          {
            breakpoint: 1024,
            options: {
              chart: {
                // height: 300
              },
              plotOptions: {
                bar: {
                  horizontal: false,
                  columnWidth: "50%",
                }
              }
            }
          },
          {
            breakpoint: 768,
            options: {
              chart: {
                height: 250,
              },
              plotOptions: {
                bar: {
                  horizontal: true,
                  columnWidth: "40%",
                }
              }
            }
          }
        ]
    };

  }

  ngOnInit(): void {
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


}
