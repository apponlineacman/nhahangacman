import { formatNumber } from "@angular/common";
import { Pipe, PipeTransform } from "@angular/core";


@Pipe({ name: 'formatVNNumber' })
export class FormatVNNumberPipe implements PipeTransform {
    transform(
        value: any,
        format: string = '1.3-3',
        locale: string = 'vi-VN'
    ): string {

        function formatThreeDecimal(value: number | string): string {
            if (value == null || isNaN(Number(value))) return '';

            const num = Number(value);

            if (num % 1 === 0) {
                return num.toString(); 
            }

            return num.toFixed(3).replace('.', ',');
        }
        return formatThreeDecimal(value);
    }
}