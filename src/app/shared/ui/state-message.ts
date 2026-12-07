import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Icon } from './icon';

/** Empty / error placeholder with an optional retry action. */
@Component({
  selector: 'app-state-message',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  host: {
    '[attr.role]': 'kind() === "error" ? "alert" : "status"',
    '[class.is-error]': 'kind() === "error"',
  },
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--space-3);
      padding: var(--space-8) var(--space-4);
      text-align: center;
      color: var(--color-text-muted);
    }
    :host(.is-error) app-icon {
      color: #f87171;
    }
  `,
  template: `
    <app-icon [name]="kind() === 'error' ? 'alert' : 'info'" [size]="28" />
    <p>{{ message() }}</p>
    @if (retryable()) {
      <button type="button" class="btn btn--outline" (click)="retry.emit()">Try again</button>
    }
  `,
})
export class StateMessage {
  readonly kind = input<'empty' | 'error'>('empty');
  readonly message = input.required<string>();
  readonly retryable = input(false);
  readonly retry = output();
}
