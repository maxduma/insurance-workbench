import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChildren,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { A11yModule } from '@angular/cdk/a11y';
import {
  CdkMenu,
  CdkMenuGroup,
  CdkMenuItem,
  CdkMenuItemRadio,
  CdkMenuTrigger,
} from '@angular/cdk/menu';
import { CdkConnectedOverlay, CdkOverlayOrigin, ConnectedPosition } from '@angular/cdk/overlay';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';
import { Session } from '../../../core/auth/session';
import { ToastService } from '../../../core/notifications/toast-service';
import { ACCOUNT_STATUSES, APPETITES, Account, AccountStatus } from '../../../core/models/account';
import { CompactCurrencyPipe } from '../../../shared/pipes/compact-currency-pipe';
import { Badge } from '../../../shared/ui/badge';
import { Icon } from '../../../shared/ui/icon';
import { Paginator } from '../../../shared/ui/paginator';
import { Skeleton } from '../../../shared/ui/skeleton';
import { StateMessage } from '../../../shared/ui/state-message';
import { StatusDot } from '../../../shared/ui/status-dot';
import { WinnabilityMeter } from '../../../shared/ui/winnability-meter';
import { lossRatioTone } from '../../../shared/utils/scores';
import { Tone } from '../../../shared/utils/tone';
import { AccountsListStore, AccountsScope } from '../data/accounts-list-store';
import {
  ACCOUNT_GROUP_FIELDS,
  AccountGroupField,
  AccountSortField,
  PAGE_SIZES,
} from '../data/accounts-query';

interface Column {
  key: AccountSortField;
  label: string;
  numeric?: boolean;
}

const COLUMNS: Column[] = [
  { key: 'name', label: 'Account name/type' },
  { key: 'line', label: 'Line' },
  { key: 'broker', label: 'Broker' },
  { key: 'renewalDate', label: 'Renewal date' },
  { key: 'premium', label: 'Premium', numeric: true },
  { key: 'ratedPremium', label: 'Rated premium', numeric: true },
  { key: 'lossRatio', label: 'Loss ratio' },
  { key: 'appetite', label: 'Appetite' },
  { key: 'status', label: 'Status' },
  { key: 'triage', label: 'Triage' },
  { key: 'winnability', label: 'Winnability' },
];

const GROUP_LABELS: Record<AccountGroupField, string> = {
  status: 'Status',
  appetite: 'Appetite',
  broker: 'Broker',
  line: 'Line',
};

const STATUS_TONES: Record<AccountStatus, Tone> = {
  Active: 'good',
  'Under review': 'info',
  Pending: 'warn',
  Inactive: 'neutral',
};

let nextId = 0;

@Component({
  selector: 'app-accounts-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [AccountsListStore],
  imports: [
    ReactiveFormsModule,
    DatePipe,
    A11yModule,
    CdkMenuTrigger,
    CdkMenu,
    CdkMenuGroup,
    CdkMenuItem,
    CdkMenuItemRadio,
    CdkConnectedOverlay,
    CdkOverlayOrigin,
    CompactCurrencyPipe,
    Badge,
    Icon,
    Paginator,
    Skeleton,
    StateMessage,
    StatusDot,
    WinnabilityMeter,
  ],
  templateUrl: './accounts-table.html',
  styleUrl: './accounts-table.scss',
})
export class AccountsTable {
  readonly heading = input('My accounts');
  readonly scope = input<AccountsScope>('all');

  protected readonly store = inject(AccountsListStore);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  protected readonly canEdit = inject(Session).canEdit;

  protected readonly uid = `accounts-${nextId++}`;
  protected readonly columns = COLUMNS;
  protected readonly statuses = ACCOUNT_STATUSES;
  protected readonly appetites = APPETITES;
  protected readonly groupFields = ACCOUNT_GROUP_FIELDS;
  protected readonly groupLabels = GROUP_LABELS;
  protected readonly pageSizes = PAGE_SIZES;
  protected readonly statusTone = STATUS_TONES;
  protected readonly lossRatioTone = lossRatioTone;
  protected readonly skeletonRows = [1, 2, 3, 4];
  protected readonly filterPositions: ConnectedPosition[] = [
    { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 8 },
    { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -8 },
  ];

  protected readonly query = this.store.query;
  protected readonly search = new FormControl(this.query().q, { nonNullable: true });
  protected readonly filterOpen = signal(false);
  /** Roving tab stop: index of the focusable row among account rows. */
  protected readonly activeIndex = signal(0);
  protected readonly accountRows = computed(() =>
    this.store.rows().filter((row) => row.kind === 'account'),
  );
  protected readonly sortLabel = computed(() => {
    const { sort } = this.query();
    return COLUMNS.find((c) => c.key === sort)?.label ?? null;
  });

  private readonly rowElements = viewChildren<ElementRef<HTMLTableRowElement>>('accountRow');

  constructor() {
    effect(() => this.store.scope.set(this.scope()));

    // Debounced search → store (the store's switchMap cancels stale requests).
    this.search.valueChanges
      .pipe(
        debounceTime(300),
        map((value) => value.trim()),
        distinctUntilChanged(),
        takeUntilDestroyed(),
      )
      .subscribe((value) => this.store.setSearch(value));

    // Keep the input in sync when the query changes from the URL (e.g. header search).
    effect(() => {
      const q = this.query().q;
      if (this.search.value.trim() !== q) this.search.setValue(q, { emitEvent: false });
    });

    // Reset the roving tab stop when the visible rows change.
    effect(() => {
      this.accountRows();
      this.activeIndex.set(0);
    });
  }

  protected ariaSort(key: AccountSortField): 'ascending' | 'descending' | 'none' {
    const { sort, order } = this.query();
    if (sort !== key) return 'none';
    return order === 'asc' ? 'ascending' : 'descending';
  }

  protected open(account: Account): void {
    void this.router.navigate(['/accounts', account.id]);
  }

  protected onRowKeydown(event: KeyboardEvent, index: number, account: Account): void {
    const rows = this.rowElements();
    let next: number;
    switch (event.key) {
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.open(account);
        return;
      case 'ArrowDown':
        next = Math.min(rows.length - 1, index + 1);
        break;
      case 'ArrowUp':
        next = Math.max(0, index - 1);
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = rows.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    this.activeIndex.set(next);
    rows[next]?.nativeElement.focus();
  }

  protected closeFilter(event?: MouseEvent, origin?: HTMLElement): void {
    // The trigger itself toggles the panel; ignore "outside" clicks that land on it.
    if (event && origin?.contains(event.target as Node)) return;
    this.filterOpen.set(false);
  }

  protected onFilterKeydown(event: KeyboardEvent, origin: HTMLElement): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.filterOpen.set(false);
      origin.focus();
    }
  }

  protected createAccount(): void {
    this.toasts.info('Creating accounts is outside this demo. Open an account to add a policy.');
  }
}
