import { Component, CUSTOM_ELEMENTS_SCHEMA, Inject, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { ReportSaleRequest } from 'app/core/models/request/dashboard/report-sale-request';
import { LoadingService } from 'app/core/services/loading.service';
import { DashboardStore } from 'app/core/stores/dashboard.store';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { combineLatest, Observable } from 'rxjs';
declare var $: any;

@UntilDestroy()
@Component({
  selector: 'app-bar-chart',
  imports: [
    BaseChartDirective
  ],
  templateUrl: './bar-chart.component.html',
  styleUrl: './bar-chart.component.css',
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class BarChartComponent implements OnInit {
  barChartType: any = 'bar';
  dataDashboardVm$: Observable<any>;
  labels: any = [];
  data: any = [];
  barChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    scales: {
      y: {
        ticks: {
          callback: function (value: any) {
            if (value >= 1000000000) {
              return (value / 1000000000).toFixed(1) + 'tỷ';
            } else if (value >= 1000000) {
              return (value / 1000000).toFixed(0) + 'tr';
            }
            return value.toLocaleString('en-EN');
          }
        },
      },

    },
    plugins: {
      legend: {
        position: 'top',
      },
      tooltip: {
        enabled: true,
        backgroundColor: 'rgba(0, 119, 255, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#fff',
        borderWidth: 1,
        cornerRadius: 4,
        padding: 10,
        callbacks: {
          title: function (tooltipItems) {
            return '';
          },
          label: function (tooltipItem) {
            let data: any = tooltipItem.raw;
            if (data >= 1000000000) {
              data = (data / 1000000000).toFixed(1) + 'tỷ';
            } else if (data >= 1000000) {
              data = (data / 1000000).toFixed(0) + 'tr';
            } else {
              data = data.toLocaleString('en-EN');
            }
            return `Giá trị: ${data.toLocaleString('en-EN')}`;
          }
        }
      },
      title: {
        display: false,
        text: 'Demo chart js',
      },
    },
  };

  barChartLabels = ['January', 'February', 'March', 'April', 'May', 'June'];

  public barChartData: ChartConfiguration<'bar'>['data'] = {
    labels: this.labels,
    datasets: [
      {
        data: this.data,
        label: 'Doanh thu (VNĐ)',
        barThickness: 25,
        backgroundColor: '#007bff',
      },
    ]
  };

  constructor(
    private dashboardStore: DashboardStore,
    @Inject(LoadingService) private loadingService: LoadingService
  ) {
    this.dataDashboardVm$ = this.dashboardStore.dataDashboardVm$;
  }


  ngOnInit(): void {
    this.subscribeFilter();
    this.handleUpdateChart();
  }


  getReportSale(type: string = "dd/MM/yyyy", byMonth: string = "thismonth") {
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
      this.labels = [];
      if (item.length > 0) {
        for (let i = 0; i < item.length; i++) {
          this.labels.push(item[i].Subject);
          this.data.push(item[i].Total);
        }

        this.barChartData = {
          labels: this.labels,
          datasets: [
            {
              data: this.data,
              label: 'Doanh thu (VNĐ)',
              barThickness: 25,
              backgroundColor: '#007bff',
            },
          ]
        };

      }
    })
  }

  subscribeFilter() {
    combineLatest([
      this.dashboardStore.getFilterSaleByType$,
      this.dashboardStore.getFilterSaleByMonth$
    ]).pipe(untilDestroyed(this)).subscribe(([type, month]) => {
      this.getReportSale(type, month);
    });
  }

}
