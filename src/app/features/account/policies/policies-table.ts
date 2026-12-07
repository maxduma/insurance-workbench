import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Dialog } from '@angular/cdk/dialog';
import {
  CdkMenu,
  CdkMenuGroup,
  CdkMenuItem,
  CdkMenuItemRadio,
  CdkMenuTrigger,
} from '@angular/cdk/menu';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';
import { ToastService } from '../../../core/notifications/toast-service';
import { POLICY_STATUSES, Policy, PolicyStatus } from '../../../core/models/policy';
import { Badge } from '../../../shared/ui/badge';
import { ConfirmDialog, ConfirmDialogData } from '../../../shared/ui/confirm-dialog';
import { Icon } from '../../../shared/ui/icon';
import { Skeleton } from '../../../shared/ui/skeleton';
import { StateMessage } from '../../../shared/ui/state-message';
import { StatusDot } from '../../../shared/ui/status-dot';
import { lineStyle } from '../../../shared/utils/line-style';
import { lossRatioTone } from '../../../shared/utils/scores';
import { Tone } from '../../../shared/utils/tone';
import { AccountDetailStore } from '../data/account-detail-store';
import { policyRateChange, policyTotals } from '../data/policy-math';
import { PolicyFormData, PolicyFormDialog } from './policy-form-dialog';

type PolicyGroup = 'none' | 'status' | 'lob';

const STATUS_TONES: Record<PolicyStatus, Tone> = {
  Active: 'good',
  Pending: 'warn',
  Expired: 'neutral',
  Cancelled: 'bad',
};

/** Rate changes above this threshold are highlighted. */
export const RATE_CHANGE_ALERT = 5;

@Component({
  selector: 'app-policies-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CurrencyPipe,
    DatePipe,
    ReactiveFormsModule,
    CdkMenuTrigger,
    CdkMenu,
    CdkMenuGroup,
    CdkMenuItem,
    CdkMenuItemRadio,
    Badge,
    Icon,
    Skeleton,
    StateMessage,
    StatusDot,
  ],
  templateUrl: './policies-table.html',
  styleUrl: './policies-table.scss',
})
export class PoliciesTable {
  protected readonly store = inject(AccountDetailStore);
  private readonly dialog = inject(Dialog);
  private readonly injector = inject(Injector);
  private readonly toasts = inject(ToastService);

  protected readonly statuses = POLICY_STATUSES;
  protected readonly statusTone = STATUS_TONES;
  protected readonly lossRatioTone = lossRatioTone;
  protected readonly rateChange = policyRateChange;
  protected readonly lineStyle = lineStyle;
  protected readonly rateAlert = RATE_CHANGE_ALERT;

  protected readonly search = new FormControl('', { nonNullable: true });
  private readonly term = toSignal(
    this.search.valueChanges.pipe(
      debounceTime(250),
      map((value) => value.trim().toLowerCase()),
      distinctUntilChanged(),
      takeUntilDestroyed(),
    ),
    { initialValue: '' },
  );
  protected readonly statusFilter = signal<PolicyStatus | 'all'>('all');
  protected readonly group = signal<PolicyGroup>('none');

  protected readonly visible = computed(() => {
    const term = this.term();
    const status = this.statusFilter();
    return this.store
      .policies()
      .filter(
        (p) =>
          (status === 'all' || p.status === status) &&
          (!term || `${p.lob} ${p.policyNo} ${p.status}`.toLowerCase().includes(term)),
      );
  });

  /** Totals follow the visible rows, so filtering shows a matching TOTAL line. */
  protected readonly totals = computed(() => policyTotals(this.visible()));

  protected readonly rows = computed(() => {
    const policies = this.visible();
    const group = this.group();
    if (group === 'none')
      return policies.map((policy) => ({ kind: 'policy' as const, key: `p${policy.id}`, policy }));
    const sorted = [...policies].sort((a, b) => String(a[group]).localeCompare(String(b[group])));
    const rows: (
      | { kind: 'group'; key: string; label: string }
      | { kind: 'policy'; key: string; policy: Policy }
    )[] = [];
    let current: string | null = null;
    for (const policy of sorted) {
      const value = String(policy[group]);
      if (value !== current) {
        current = value;
        rows.push({ kind: 'group', key: `g${value}`, label: value });
      }
      rows.push({ kind: 'policy', key: `p${policy.id}`, policy });
    }
    return rows;
  });

  private readonly addButton = viewChild<ElementRef<HTMLButtonElement>>('addButton');

  /**
   * @param trigger the row's menu button. The menu item that opened the dialog is gone
   * by the time it closes, so focus is returned to the row instead.
   */
  openForm(policy?: Policy, trigger?: HTMLElement): void {
    this.dialog.open<Policy, PolicyFormData>(PolicyFormDialog, {
      data: { policy },
      injector: this.injector,
      ariaLabelledBy: 'policy-dialog-title',
      panelClass: 'app-dialog-panel',
      backdropClass: 'app-dialog-backdrop',
      autoFocus: '#policy-no',
      restoreFocus: trigger ?? true,
    });
  }

  protected confirmDelete(policy: Policy, trigger?: HTMLElement): void {
    this.dialog
      .open<boolean, ConfirmDialogData>(ConfirmDialog, {
        data: {
          title: 'Delete policy?',
          message: `${policy.lob} (${policy.policyNo}) will be removed from this account.`,
          confirmLabel: 'Delete',
        },
        ariaLabelledBy: 'confirm-title',
        ariaDescribedBy: 'confirm-message',
        panelClass: 'app-dialog-panel',
        backdropClass: 'app-dialog-backdrop',
        role: 'alertdialog',
        // Focus is placed manually: the row (and its menu button) disappears on delete.
        restoreFocus: false,
      })
      .closed.subscribe((confirmed) => {
        if (!confirmed) {
          trigger?.focus();
          return;
        }
        // Not bound to this component's lifetime on purpose: cancelling the request
        // would skip the store's rollback. The HTTP call completes on its own.
        this.store.deletePolicy(policy).subscribe({
          next: () => this.toasts.success(`Policy ${policy.policyNo} deleted.`),
          error: () => undefined, // rolled back by the store; toast from the interceptor
        });
        this.addButton()?.nativeElement.focus();
      });
  }
}
