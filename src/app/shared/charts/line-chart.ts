import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export interface ChartPoint {
  label: string;
  value: number;
}

const WIDTH = 300;
const HEIGHT = 56;
const PAD = 6;

/** Tiny dependency-free SVG line chart (Winnability historical trend). */
@Component({
  selector: 'app-line-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: block;
    }
    svg {
      display: block;
      width: 100%;
      height: auto;
      overflow: visible;
    }
    .labels {
      display: flex;
      justify-content: space-between;
      margin-top: var(--space-2);
      color: var(--color-text-muted);
      font-size: var(--font-size-md);
    }
  `,
  template: `
    <svg [attr.viewBox]="viewBox" role="img" [attr.aria-label]="summary()">
      <polyline
        [attr.points]="points()"
        fill="none"
        stroke="var(--color-primary)"
        stroke-width="3"
        stroke-linejoin="round"
        stroke-linecap="round"
      />
    </svg>
    <div class="labels" aria-hidden="true">
      @for (point of data(); track point.label) {
        <span>{{ point.label }}</span>
      }
    </div>
  `,
})
export class LineChart {
  readonly data = input.required<ChartPoint[]>();
  /** Accessible name prefix, e.g. "Winnability". */
  readonly label = input('Trend');

  protected readonly viewBox = `0 0 ${WIDTH} ${HEIGHT}`;

  protected readonly points = computed(() => {
    const data = this.data();
    if (!data.length) return '';
    const values = data.map((p) => p.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const step = data.length > 1 ? (WIDTH - PAD * 2) / (data.length - 1) : 0;
    return data
      .map((point, i) => {
        const x = PAD + i * step;
        const y = HEIGHT - PAD - ((point.value - min) / range) * (HEIGHT - PAD * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  });

  protected readonly summary = computed(() => {
    const data = this.data();
    if (!data.length) return `${this.label()}: no data`;
    const first = data[0];
    const last = data[data.length - 1];
    return `${this.label()} trend from ${first.value}% in ${first.label} to ${last.value}% ${last.label.toLowerCase()}`;
  });
}
