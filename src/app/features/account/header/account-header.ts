import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../../core/notifications/toast-service';
import { Icon } from '../../../shared/ui/icon';
import { Skeleton } from '../../../shared/ui/skeleton';
import { initialsOf } from '../../../shared/utils/format';
import { AccountDetailStore } from '../data/account-detail-store';

@Component({
  selector: 'app-account-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon, Skeleton],
  styleUrl: './account-header.scss',
  template: `
    @if (store.account(); as account) {
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <ol>
          <li><a routerLink="/dashboard">Dashboard</a></li>
          <li><a routerLink="/accounts">Accounts</a></li>
          <li>
            <span aria-current="page">{{ account.name }}</span>
          </li>
        </ol>
      </nav>

      <div class="top">
        <div class="identity">
          <div class="logo" aria-hidden="true">
            <svg viewBox="0 0 100 100" class="logo__waves">
              <path d="M8 62c14-10 26-10 40 0s26 10 44 0v38H8z" fill="#1d6fb8" />
              <path d="M8 72c14-10 26-10 40 0s26 10 44 0v28H8z" fill="#0d4f8f" />
              <path
                d="M30 52c6-14 18-22 34-22-10 6-16 14-18 24"
                fill="none"
                stroke="#1d6fb8"
                stroke-width="5"
                stroke-linecap="round"
              />
            </svg>
            <span class="logo__initials">{{ initials() }}</span>
          </div>
          <div class="identity__text">
            <h1 class="name">{{ account.name }}</h1>
            <dl class="meta">
              <div class="meta__address">
                <dt class="visually-hidden">Address</dt>
                <dd>{{ account.address.street }}<br />{{ account.address.city }}</dd>
              </div>
              <div>
                <dt>Existing account</dt>
                <dd>{{ account.accountNo }}</dd>
              </div>
              <div>
                <dt>Broker</dt>
                <dd>{{ account.broker }}</dd>
              </div>
              <div>
                <dt>Underwriter</dt>
                <dd>{{ account.underwriter }}</dd>
              </div>
            </dl>
          </div>
        </div>

        <section class="attention" aria-labelledby="attention-title">
          <h2 id="attention-title" class="attention__title">
            <app-icon name="alert" [size]="22" /> Needs Attention
          </h2>
          @switch (store.alerts().status) {
            @case ('loading') {
              <div class="attention__grid">
                @for (i of [1, 2, 3]; track i) {
                  <app-skeleton height="56px" />
                }
              </div>
            }
            @case ('error') {
              <p class="muted">Couldn't load alerts.</p>
            }
            @default {
              <ul class="attention__grid">
                @for (alert of store.alerts().data; track alert.id) {
                  <li>
                    <p class="attention__item-title">{{ alert.title }}</p>
                    <p class="attention__detail">{{ alert.detail }}</p>
                    <button type="button" class="text-link" (click)="noop(alert.action)">
                      {{ alert.action }} <app-icon name="arrow-right" [size]="14" />
                    </button>
                  </li>
                } @empty {
                  <li class="muted">Nothing needs your attention right now.</li>
                }
              </ul>
            }
          }
        </section>
      </div>
    }
  `,
})
export class AccountHeader {
  protected readonly store = inject(AccountDetailStore);
  protected readonly initials = computed(() => initialsOf(this.store.account()?.name ?? ''));

  private readonly toasts = inject(ToastService);

  protected noop(action: string): void {
    this.toasts.info(`“${action}” is outside the scope of this demo.`);
  }
}
