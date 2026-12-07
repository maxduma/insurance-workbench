import { Pipe, PipeTransform } from '@angular/core';
import { formatCompactCurrency } from '../utils/format';

@Pipe({ name: 'compactCurrency' })
export class CompactCurrencyPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return formatCompactCurrency(value);
  }
}
