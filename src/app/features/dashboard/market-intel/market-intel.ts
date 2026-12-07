import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { ReferenceDataApi } from '../../../core/data/reference-data-api';
import { NewsItem } from '../../../core/models/dashboard';
import { Skeleton } from '../../../shared/ui/skeleton';
import { StateMessage } from '../../../shared/ui/state-message';
import { LOADING, LoadState, toLoadState } from '../../../shared/utils/load-state';
import { Tone } from '../../../shared/utils/tone';

const IMPACT_TONES: Record<NewsItem['impact'], Tone> = {
  negative: 'bad',
  warning: 'warn',
  info: 'info',
};

@Component({
  selector: 'app-market-intel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, Skeleton, StateMessage],
  styles: `
    :host {
      display: block;
    }
    ul {
      margin: var(--space-4) 0 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: flex;
      gap: var(--space-3);
      padding: var(--space-3) 0;
      border-bottom: 1px solid var(--color-border);
    }
    li:last-child {
      border-bottom: 0;
    }
    .dot {
      width: 16px;
      height: 16px;
      margin-top: 2px;
      flex-shrink: 0;
      border-radius: 50%;
      background: var(--tone);
    }
    .dot.tone-info {
      --tone: var(--color-primary-deep);
    }
    .title {
      font-size: var(--font-size-md);
    }
    .meta {
      display: block;
      margin-top: 2px;
      color: var(--color-text-muted);
      font-size: var(--font-size-xs);
    }
  `,
  template: `
    <section class="card" aria-labelledby="market-title">
      <h2 id="market-title" class="card__title">Market intelligence</h2>
      @switch (news().status) {
        @case ('loading') {
          <ul>
            @for (row of [1, 2, 3]; track row) {
              <li><app-skeleton height="40px" /></li>
            }
          </ul>
        }
        @case ('error') {
          <app-state-message kind="error" [message]="news().error ?? ''" />
        }
        @default {
          <ul>
            @for (item of news().data; track item.id) {
              <li>
                <span
                  class="dot"
                  [class]="'dot tone-' + impactTone[item.impact]"
                  aria-hidden="true"
                ></span>
                <p class="title">
                  <span class="visually-hidden"
                    >{{
                      item.impact === 'negative'
                        ? 'Risk'
                        : item.impact === 'warning'
                          ? 'Watch'
                          : 'Info'
                    }}:
                  </span>
                  {{ item.title }}
                  <span class="meta"
                    >{{ item.source }} · {{ item.publishedAt | date: 'MMM d' }}</span
                  >
                </p>
              </li>
            } @empty {
              <li class="muted">No market news right now.</li>
            }
          </ul>
        }
      }
    </section>
  `,
})
export class MarketIntel {
  protected readonly impactTone = IMPACT_TONES;
  protected readonly news = toSignal(inject(ReferenceDataApi).news$.pipe(toLoadState()), {
    initialValue: LOADING as LoadState<NewsItem[]>,
  });
}
