import { Pipe, PipeTransform } from '@angular/core';
import { token } from '../../shared/utils/utils';

@Pipe({ name: 'cssVar' })
export class CssVarPipe implements PipeTransform {
  transform(group: string, name: string): string {
    return `var(${token(group, name)})`;
  }
}
