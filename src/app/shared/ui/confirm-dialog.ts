import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { A11yModule } from '@angular/cdk/a11y';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmLabel?: string;
}

@Component({
  selector: 'app-confirm-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [A11yModule],
  styles: `
    :host {
      display: grid;
      gap: var(--space-4);
      width: min(440px, calc(100vw - 32px));
      padding: var(--space-6);
    }
    h2 {
      font-size: var(--font-size-xl);
    }
    .actions {
      display: flex;
      justify-content: flex-end;
      gap: var(--space-2);
    }
    .btn--danger {
      background: var(--color-danger);
      color: #fff;
    }
  `,
  template: `
    <h2 id="confirm-title">{{ data.title }}</h2>
    <p class="muted" id="confirm-message">{{ data.message }}</p>
    <div class="actions">
      <button type="button" class="btn btn--ghost" cdkFocusInitial (click)="ref.close(false)">
        Cancel
      </button>
      <button type="button" class="btn btn--danger" (click)="ref.close(true)">
        {{ data.confirmLabel ?? 'Confirm' }}
      </button>
    </div>
  `,
})
export class ConfirmDialog {
  protected readonly data = inject<ConfirmDialogData>(DIALOG_DATA);
  protected readonly ref = inject<DialogRef<boolean>>(DialogRef);
}
