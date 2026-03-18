import { Component, Inject, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { ReportSaleRequest } from 'app/core/models/request/dashboard/report-sale-request';
import { LoadingService } from 'app/core/services/loading.service';
import { DashboardStore } from 'app/core/stores/dashboard.store';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { combineLatest, Observable } from 'rxjs';

@UntilDestroy()
@Component({
  selector: 'app-bar-chart-horizontal',
  imports: [BaseChartDirective],
  templateUrl: './bar-chart-horizontal.component.html',
  styleUrl: './bar-chart-horizontal.component.css'
})
export class BarChartHorizontalComponent implements OnInit {
  public barChartType: any = 'bar';
  dataDashboardVm$: Observable<any>;
  labels: any = [];
  data: any = [];
  type: string = "";

  public barChartData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Số lượng',
        barThickness: 25,
        backgroundColor: '#007bff',
      },
    ]
  };

  public barChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    indexAxis: 'y',
    scales: {
      x: {
        beginAtZero: true,
        ticks: {
          callback: function (value) {
            if (typeof value === 'number') {
              if (value >= 1000000000) {
                return (value / 1000000000).toFixed(1) + 'tỷ';
              } else if (value >= 1000000) {
                return (value / 1000000).toFixed(0) + 'tr';
              }
              return value.toLocaleString('vi-VN'); // Sử dụng 'vi-VN' để định dạng số VN
            }
            return value;
          }
        }
      },
      y: {
        type: 'category',
      }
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
            return tooltipItems[0].label; // Hiển thị nhãn (Áo Thun, Quần Jean,...)
          },
          label: function (tooltipItem) {
            const value = tooltipItem.raw as number;
            if (value >= 1000000000) {
              return `${(value / 1000000000).toFixed(1)}tỷ`;
            } else if (value >= 1000000) {
              return `${(value / 1000000).toFixed(0)}tr`;
            }
            return `${value.toLocaleString('vi-VN')}`;
          }
        }
      },
      title: {
        display: false,
        text: 'Demo chart js',
      },
    }
  };

  constructor(
    private dashboardStore: DashboardStore,
    @Inject(LoadingService) private loadingService: LoadingService
  ) {
    this.dataDashboardVm$ = this.dashboardStore.dataDashboardVm$;
  }


  ngOnInit(): void {
    // this.getTopProduct();
    this.subscribeFilter();
    this.handleChangeChart();
  }

  getTopProduct(type: string = "", filter: string = "today") {
    this.loadingService.show();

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
    this.loadingService.hide();
  }

  handleChangeChart() {
    this.dashboardStore.getDataTopProduct$.pipe(untilDestroyed(this)).subscribe(item => {
      this.labels = [];
      this.data = []
      if (item.length > 0) {
        for (let i = 0; i < item.length; i++) {
          this.labels.push(item[i].Subject);
          this.data.push(item[i].Value);
        }

        this.barChartData = {
          labels: this.labels,
          datasets: [
            {
              data: this.data,
              label: this.type == "1" ? 'Số lượng' : "Doanh thu",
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
      this.dashboardStore.getFilterTopProductByType$,
      this.dashboardStore.getFilterTopProductByMonth$
    ]).pipe(untilDestroyed(this)).subscribe(([type, month]) => {
      this.type = type;
      this.getTopProduct(type, month);
    });
  }
}
