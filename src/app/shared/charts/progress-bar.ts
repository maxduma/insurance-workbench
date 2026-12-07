import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { formatCompactCurrency } from '../utils/format';

/** Progress towards a currency target ("$8.1M ... $12M", 67%). */
@Component({
  selector: 'app-progress-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: block;
    }
    .row {
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }
    .track {
      position: relative;
      flex: 1;
      height: 26px;
      border-radius: var(--radius-sm);
      background: var(--color-border);
    }
    .fill {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      min-width: 64px;
      height: 100%;
      padding-right: var(--space-1);
      border-radius: var(--radius-sm);
      background: linear-gradient(90deg, rgb(59 130 246 / 15%), var(--color-primary-deep));
    }
    .fill__value {
      padding: 2px 10px;
      border-radius: var(--radius-pill);
      background: var(--color-primary);
      color: #fff;
      font-size: var(--font-size-sm);
      font-weight: 600;
    }
    .target {
      font-weight: 600;
    }
    .percent {
      display: block;
      margin-top: 4px;
      color: var(--color-text-muted);
      font-size: 11px;
      text-align: right;
    }
  `,
  template: `
    <p class="eyebrow" [id]="labelId()">{{ label() }}</p>
    <div class="row">
      <div
        class="track"
        role="progressbar"
        [attr.aria-labelledby]="labelId()"
        aria-valuemin="0"
        aria-valuemax="100"
        [attr.aria-valuenow]="percent()"
        [attr.aria-valuetext]="valueText()"
      >
        <div class="fill" [style.width.%]="percent()">
          <span class="fill__value">{{ valueLabel() }}</span>
        </div>
        <span class="percent" [style.width.%]="percent()" aria-hidden="true">{{ percent() }}%</span>
      </div>
      <span class="target" aria-hidden="true">{{ targetLabel() }}</span>
    </div>
  `,
})
export class ProgressBar {
  readonly label = input.required<string>();
  readonly value = input.required<number>();
  readonly target = input.required<number>();

  private static nextId = 0;
  protected readonly labelId = computed(() => `progress-${this.uid}`);
  private readonly uid = ProgressBar.nextId++;

  protected readonly percent = computed(() =>
    this.target() > 0 ? Math.min(100, Math.round((this.value() / this.target()) * 100)) : 0,
  );
  protected readonly valueLabel = computed(() => formatCompactCurrency(this.value()));
  protected readonly targetLabel = computed(() => formatCompactCurrency(this.target()));
  protected readonly valueText = computed(
    () => `${this.valueLabel()} of ${this.targetLabel()} (${this.percent()}%)`,
  );
}
