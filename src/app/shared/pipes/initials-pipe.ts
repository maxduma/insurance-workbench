import { Pipe, PipeTransform } from '@angular/core';
import { initialsOf } from '../utils/format';

@Pipe({ name: 'initials' })
export class InitialsPipe implements PipeTransform {
  transform(name: string | null | undefined): string {
    return name ? initialsOf(name) : '';
  }
}
