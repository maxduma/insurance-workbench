import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from '../../../core/notifications/toast-service';
import { QUICK_ACTIONS } from './quick-actions.config';

@Component({
  selector: 'app-quick-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: block;
    }
    .actions {
      display: grid;
      gap: var(--space-2);
      margin-top: var(--space-6);
    }
    .btn {
      width: 100%;
    }
  `,
  template: `
    <section class="card" aria-labelledby="quick-actions-title">
      <h2 id="quick-actions-title" class="card__title">Quick actions</h2>
      <div class="actions">
        @for (action of actions; track action) {
          <button type="button" class="btn btn--primary" (click)="run(action)">{{ action }}</button>
        }
      </div>
    </section>
  `,
})
export class QuickActions {
  private readonly toasts = inject(ToastService);
  protected readonly actions = QUICK_ACTIONS;

  protected run(action: string): void {
    this.toasts.info(`“${action}” is outside the scope of this demo.`);
  }
}
