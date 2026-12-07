import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { ToastService } from '../../../core/notifications/toast-service';
import { ACCOUNT_STAGES, Account } from '../../../core/models/account';
import { Icon } from '../../../shared/ui/icon';

/** Account lifecycle stepper + Compliance & Documentation checklist. */
@Component({
  selector: 'app-account-status',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  styleUrl: './account-status.scss',
  template: `
    <section class="status" aria-labelledby="status-title">
      <h2 id="status-title" class="section-title">Account Status</h2>
      <ol class="card stepper">
        @for (step of steps(); track step.label) {
          <li
            class="step"
            [class.is-done]="step.done"
            [attr.aria-current]="step.current ? 'step' : null"
          >
            <span class="step__icon" aria-hidden="true">
              <app-icon name="check" [size]="16" [strokeWidth]="2" />
            </span>
            <span class="step__label">{{ step.label }}</span>
            <span class="visually-hidden">{{
              step.done ? '(completed)' : step.current ? '(in progress)' : '(not started)'
            }}</span>
          </li>
        }
      </ol>
    </section>

    <section class="compliance" aria-labelledby="compliance-title">
      <div class="compliance__heading">
        <h2 id="compliance-title" class="section-title">Compliance &amp; Documentation</h2>
        <button type="button" class="text-link" (click)="seeHistory()">
          See history <app-icon name="arrow-right" [size]="14" />
        </button>
      </div>
      <ul class="card checklist">
        @for (item of account().compliance; track item.label) {
          <li [class.is-done]="item.done">
            <app-icon [name]="item.done ? 'check-circle' : 'alert'" [size]="22" />
            {{ item.label }}
            <span class="visually-hidden">{{ item.done ? 'complete' : 'outstanding' }}</span>
          </li>
        }
      </ul>
    </section>
  `,
})
export class AccountStatus {
  readonly account = input.required<Account>();
  private readonly toasts = inject(ToastService);

  protected readonly steps = computed(() => {
    const stage = this.account().stage;
    return ACCOUNT_STAGES.map((label, index) => ({
      label,
      done: index <= stage,
      current: index === stage + 1,
    }));
  });

  protected seeHistory(): void {
    this.toasts.info('Compliance history is outside the scope of this demo.');
  }
}
