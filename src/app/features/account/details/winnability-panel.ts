import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LineChart } from '../../../shared/charts/line-chart';
import { Icon } from '../../../shared/ui/icon';
import { Skeleton } from '../../../shared/ui/skeleton';
import { StateMessage } from '../../../shared/ui/state-message';
import { WinnabilityMeter } from '../../../shared/ui/winnability-meter';
import { AccountDetailStore } from '../data/account-detail-store';

@Component({
  selector: 'app-winnability-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, LineChart, Skeleton, StateMessage, WinnabilityMeter],
  styleUrl: './winnability-panel.scss',
  templateUrl: './winnability-panel.html',
})
export class WinnabilityPanel {
  protected readonly store = inject(AccountDetailStore);

  protected readonly trend = computed(
    () =>
      this.store.winnability().data?.history.map((h) => ({ label: h.label, value: h.score })) ?? [],
  );

  protected readonly position = computed(() => {
    const data = this.store.winnability().data;
    if (!data) return [];
    return [
      { label: 'Your score', value: data.score, strong: true },
      { label: 'Market Avg', value: data.marketAverage, strong: false },
      { label: 'Top competitor', value: data.topCompetitor, strong: false },
    ];
  });

  /** Bars are scaled relative to the strongest factor on either side. */
  protected readonly maxImpact = computed(() => {
    const data = this.store.winnability().data;
    if (!data) return 1;
    return Math.max(1, ...[...data.increasing, ...data.decreasing].map((f) => Math.abs(f.impact)));
  });

  protected barWidth(impact: number): number {
    return (Math.abs(impact) / this.maxImpact()) * 100;
  }
}
