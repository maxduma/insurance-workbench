import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { winnabilityLevel } from '../utils/scores';

/** "●●●● Very Strong" pill (filled dots = level out of 4). */
@Component({
  selector: 'app-winnability-meter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'img',
    '[attr.aria-label]': '"Winnability: " + level().label + " (" + score() + "%)"',
    '[class.is-bare]': 'bare()',
  },
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 2px 10px;
      border: 1px solid var(--color-primary);
      border-radius: var(--radius-pill);
      color: var(--color-primary-text);
      font-size: var(--font-size-sm);
      white-space: nowrap;
    }
    :host(.is-bare) {
      border: 0;
      padding: 0;
    }
    .dots {
      display: inline-flex;
      gap: 4px;
    }
    .dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: var(--color-primary);
      opacity: 0.3;
    }
    .dot.is-on {
      opacity: 1;
    }
  `,
  template: `
    <span class="dots" aria-hidden="true">
      @for (i of [1, 2, 3, 4]; track i) {
        <span class="dot" [class.is-on]="i <= level().dots"></span>
      }
    </span>
    @if (showLabel()) {
      <span aria-hidden="true">{{ level().label }}</span>
    }
  `,
})
export class WinnabilityMeter {
  readonly score = input.required<number>();
  readonly showLabel = input(true);
  readonly bare = input(false);
  protected readonly level = computed(() => winnabilityLevel(this.score()));
}
