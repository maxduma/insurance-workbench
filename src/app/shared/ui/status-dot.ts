import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Tone } from '../utils/tone';

@Component({
  selector: 'app-status-dot',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': '"tone-" + tone()' },
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
      font-size: var(--font-size-sm);
    }
    :host::before {
      content: '';
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: var(--tone);
      flex-shrink: 0;
    }
  `,
  template: `<ng-content />`,
})
export class StatusDot {
  readonly tone = input<Tone>('info');
}
