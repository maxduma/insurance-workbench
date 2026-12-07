import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ReferenceDataApi } from '../../../core/data/reference-data-api';
import { PortfolioGoal } from '../../../core/models/dashboard';
import { GaugeBar } from '../../../shared/charts/gauge-bar';
import { ProgressBar } from '../../../shared/charts/progress-bar';
import { Skeleton } from '../../../shared/ui/skeleton';
import { StateMessage } from '../../../shared/ui/state-message';
import { LOADING, LoadState, toLoadState } from '../../../shared/utils/load-state';

@Component({
  selector: 'app-portfolio-goals',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [GaugeBar, ProgressBar, Skeleton, StateMessage],
  styles: `
    :host {
      display: block;
      min-width: 0;
    }
    .card {
      height: 100%;
    }
    .goals {
      display: grid;
      gap: var(--space-6);
      margin: var(--space-6) 0 0;
      padding: 0;
      list-style: none;
    }
  `,
  template: `
    <section class="card" aria-labelledby="goals-title">
      <h2 id="goals-title" class="card__title">Portfolio goals</h2>
      @switch (goals().status) {
        @case ('loading') {
          <div class="goals">
            @for (row of [1, 2, 3, 4]; track row) {
              <app-skeleton height="64px" />
            }
          </div>
        }
        @case ('error') {
          <app-state-message kind="error" [message]="goals().error ?? ''" />
        }
        @default {
          <ul class="goals">
            @for (goal of goals().data; track goal.id) {
              <li>
                @switch (goal.kind) {
                  @case ('gauge') {
                    <app-gauge-bar [goal]="goal" />
                  }
                  @case ('progress') {
                    <app-progress-bar
                      [label]="goal.label"
                      [value]="goal.value"
                      [target]="goal.target"
                    />
                  }
                }
              </li>
            }
          </ul>
        }
      }
    </section>
  `,
})
export class PortfolioGoals {
  protected readonly goals = toSignal(inject(ReferenceDataApi).goals$.pipe(toLoadState()), {
    initialValue: LOADING as LoadState<PortfolioGoal[]>,
  });
}
