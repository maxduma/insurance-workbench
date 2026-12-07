import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Tone } from '../utils/tone';

/**
 * Pill badge. `solid` = filled tone (loss ratio), `soft` = dark navy pill (appetite),
 * `outline` = blue outline (triage).
 */
@Component({
  selector: 'app-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"badge badge--" + variant() + " tone-" + tone()',
  },
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 52px;
      min-height: 24px;
      padding: 0 10px;
      border-radius: var(--radius-pill);
      font-size: var(--font-size-xs);
      font-weight: 600;
      white-space: nowrap;
    }
    :host(.badge--solid) {
      background: var(--tone);
      color: var(--tone-text);
    }
    :host(.badge--soft) {
      min-width: 84px;
      background: #1c2a52;
      color: var(--color-text);
      font-weight: 600;
    }
    :host(.badge--outline) {
      min-width: 44px;
      border: 1px solid var(--color-primary);
      color: var(--color-text);
      font-weight: 400;
    }
    :host(.badge--label) {
      min-width: 0;
      background: var(--color-primary-deep);
      color: #fff;
      font-weight: 500;
      font-size: var(--font-size-sm);
      padding: 0 12px;
    }
  `,
  template: `<ng-content />`,
})
export class Badge {
  readonly tone = input<Tone>('info');
  readonly variant = input<'solid' | 'soft' | 'outline' | 'label'>('solid');
}
