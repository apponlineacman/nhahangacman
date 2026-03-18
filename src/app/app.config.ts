import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { providePrimeNG } from 'primeng/config';
import { routes } from './app.routes';
import { HttpClient, provideHttpClient } from '@angular/common/http';
import { provideTranslateService, TranslateLoader } from "@ngx-translate/core";
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { MessageService } from 'primeng/api';
import { DefaultPreset } from '../my-preset';
import { PrimengConfig } from './primeng.config';
import { provideToastr } from 'ngx-toastr';
import { KeygaimStore } from './core/stores/keygaim.store';
import { CreateOrderStore } from './core/stores/create-order.store';

const httpLoaderFactory: (http: HttpClient) => TranslateHttpLoader = (http: HttpClient) =>
  new TranslateHttpLoader(http, './i18n/', '.json');

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideHttpClient(
    ),
    provideAnimationsAsync(),
    provideRouter(routes),
    provideToastr(),
    provideTranslateService({
      loader: {
        provide: TranslateLoader,
        useFactory: httpLoaderFactory,
        deps: [HttpClient],
      },
    }),
    providePrimeNG({
      theme: {
        preset: DefaultPreset,
        options: {
          prefix: PrimengConfig.prefix,
          cssLayer: {
            name: 'primeng',
            order: 'theme, base, primeng'
          },
          darkModeSelector: PrimengConfig.darkModeSelector
        },
      },
      translation: {
        accept: 'Chấp nhận',
        reject: 'Từ chối',
        // Các bản dịch khác bạn thêm vào đây
        today: 'Hôm nay',
        clear: 'Xóa',
        dayNames: ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'],
        dayNamesShort: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'],
        dayNamesMin: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'],
        monthNames: [
          'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4',
          'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8',
          'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
        ],
        monthNamesShort: [
          'Th01', 'Th02', 'Th03', 'Th04', 'Th05', 'Th06',
          'Th07', 'Th08', 'Th09', 'Th10', 'Th11', 'Th12'
        ],
        weekHeader: 'Tuần',
        firstDayOfWeek: 1,
        dateFormat: 'dd/mm/yy',
      }
    }),
        CreateOrderStore,  // ← THÊM
    KeygaimStore,  
    MessageService,
  ]
};


