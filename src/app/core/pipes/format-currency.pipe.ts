import { Pipe, PipeTransform } from '@angular/core';
import { formatNumber } from '@angular/common';

@Pipe({
  name: 'formatCurrency',
  standalone: true // nếu bạn đang dùng standalone component/module
})
export class FormatCurrencyPipe implements PipeTransform {
  // transform(
  //   value: unknown,
  //   format: string = '1.0-0',
  //   locale: string = 'vi-VN'
  // ): string {
  //   if (value == null || isNaN(Number(value))) return '';
  //   return formatNumber(Number(value), locale, format);
  // }
  transform(
    value: unknown,
    format: string = '1.0-0',
    locale: string = 'vi-VN'
  ): string {
    if (value == null || isNaN(Number(value))) return '';

    const intValue = Math.floor(Number(value));

    return formatNumber(intValue, locale, format);
  }
}


