import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { GaugeGoal } from '../../core/models/dashboard';
import { gaugeStatus, scalePosition } from './gauge-status';

/** Segmented red/yellow/green gauge with a target marker (Portfolio goals). */
@Component({
  selector: 'app-gauge-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './gauge-bar.scss',
  template: `
    <p class="eyebrow" [id]="labelId()">{{ goal().label }}</p>
    <div
      class="gauge"
      role="meter"
      [attr.aria-labelledby]="labelId()"
      [attr.aria-valuemin]="goal().scale.min"
      [attr.aria-valuemax]="goal().scale.max"
      [attr.aria-valuenow]="goal().value"
      [attr.aria-valuetext]="valueText()"
    >
      <span class="gauge__target" [style.left.%]="targetPosition()" aria-hidden="true">
        <span class="gauge__target-label">TG:{{ targetLabel() }}</span>
        <span class="gauge__marker gauge__marker--down"></span>
      </span>
      <div class="gauge__track" aria-hidden="true">
        @for (band of bands(); track $index) {
          <span
            class="gauge__band"
            [class]="'gauge__band tone-' + band.tone"
            [style.width.%]="band.width"
          ></span>
        }
        <span class="gauge__value" [style.left.%]="valuePosition()">{{ goal().value }}%</span>
      </div>
      <span
        class="gauge__status"
        [class]="'gauge__status tone-' + status().tone"
        [style.left.%]="valuePosition()"
        aria-hidden="true"
      >
        <span class="gauge__marker gauge__marker--up"></span>
        <span class="gauge__status-text">{{ status().text }}</span>
      </span>
    </div>
  `,
})
export class GaugeBar {
  readonly goal = input.required<GaugeGoal>();

  protected readonly labelId = computed(() => `gauge-${this.goal().id}`);
  protected readonly status = computed(() => gaugeStatus(this.goal()));
  protected readonly valuePosition = computed(() =>
    scalePosition(this.goal().value, this.goal().scale),
  );
  protected readonly targetPosition = computed(() => {
    const goal = this.goal();
    const target = goal.targetRange
      ? (goal.targetRange[0] + goal.targetRange[1]) / 2
      : (goal.target ?? 0);
    return scalePosition(target, goal.scale);
  });
  protected readonly targetLabel = computed(() => {
    const goal = this.goal();
    return goal.targetRange ? `${goal.targetRange[0]}-${goal.targetRange[1]}%` : `${goal.target}%`;
  });
  protected readonly bands = computed(() => {
    const { scale, bands } = this.goal();
    const span = scale.max - scale.min || 1;
    return bands.map((band) => ({ tone: band.tone, width: ((band.to - band.from) / span) * 100 }));
  });
  protected readonly valueText = computed(
    () =>
      `${this.goal().value}%, target ${this.targetLabel()}, ${this.status().text.toLowerCase()}`,
  );
}
