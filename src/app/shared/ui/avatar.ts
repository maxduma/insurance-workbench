import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { initialsOf } from '../utils/format';

@Component({
  selector: 'app-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', '[style.--size.px]': 'size()' },
  styles: `
    :host {
      display: inline-grid;
      place-items: center;
      width: var(--size);
      height: var(--size);
      flex-shrink: 0;
      border-radius: 50%;
      background: #1c2a52;
      color: var(--color-text);
      font-size: calc(var(--size) * 0.42);
      font-weight: 500;
    }
  `,
  template: `{{ initials() }}`,
})
export class Avatar {
  readonly name = input.required<string>();
  readonly size = input(32);
  protected readonly initials = computed(() => initialsOf(this.name()));
}
