import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  viewChildren,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { CdkMenu, CdkMenuItem, CdkMenuTrigger } from '@angular/cdk/menu';
import { map } from 'rxjs';
import { Session } from '../../../core/auth/session';
import { ReferenceDataApi } from '../../../core/data/reference-data-api';
import { ToastService } from '../../../core/notifications/toast-service';
import { TaskInbox } from '../../../core/tasks/task-inbox';
import { WORK_QUEUES, WorkItem, WorkItemStatus, WorkQueueId } from '../../../core/models/work-item';
import { Avatar } from '../../../shared/ui/avatar';
import { Icon } from '../../../shared/ui/icon';
import { Skeleton } from '../../../shared/ui/skeleton';
import { StateMessage } from '../../../shared/ui/state-message';
import { StatusDot } from '../../../shared/ui/status-dot';
import { Tone } from '../../../shared/utils/tone';

const TAB_LABELS: Record<WorkQueueId, string> = {
  assigned: 'Assigned to me',
  pending: 'Pending Review',
  referral: 'Referrals',
};

const STATUS_TONES: Record<WorkItemStatus, Tone> = {
  New: 'info',
  'Pending Review': 'warn',
  Completed: 'good',
};

export function parseWorkQueueTab(value: string | null): WorkQueueId {
  return (WORK_QUEUES as readonly string[]).includes(value ?? '')
    ? (value as WorkQueueId)
    : 'assigned';
}

@Component({
  selector: 'app-work-queue',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DatePipe,
    CdkMenuTrigger,
    CdkMenu,
    CdkMenuItem,
    Avatar,
    Icon,
    Skeleton,
    StateMessage,
    StatusDot,
  ],
  templateUrl: './work-queue.html',
  styleUrl: './work-queue.scss',
})
export class WorkQueue {
  protected readonly inbox = inject(TaskInbox);
  protected readonly canEdit = inject(Session).canEdit;
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  private readonly user = toSignal(inject(ReferenceDataApi).currentUser$, { initialValue: null });

  protected readonly tabs = WORK_QUEUES;
  protected readonly tabLabels = TAB_LABELS;
  protected readonly statusTone = STATUS_TONES;
  protected readonly skeletonRows = [1, 2, 3, 4, 5];

  /** The selected tab lives in the URL (`?wq=`), so it survives reloads and can be shared. */
  protected readonly activeTab = toSignal(
    this.route.queryParamMap.pipe(map((params) => parseWorkQueueTab(params.get('wq')))),
    { initialValue: parseWorkQueueTab(this.route.snapshot.queryParamMap.get('wq')) },
  );
  protected readonly items = computed(() =>
    this.inbox.items().filter((item) => item.queue === this.activeTab()),
  );
  protected readonly myName = computed(() => {
    const user = this.user();
    return user ? `${user.firstName} ${user.lastName}` : 'Me';
  });

  private readonly tabButtons = viewChildren<ElementRef<HTMLButtonElement>>('tab');

  protected select(tab: WorkQueueId): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { wq: tab === 'assigned' ? null : tab },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  /** WAI-ARIA tabs pattern: arrows/Home/End move focus and activate. */
  protected onTabKeydown(event: KeyboardEvent, index: number): void {
    const last = this.tabs.length - 1;
    const keyMap: Record<string, number> = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    };
    const next = keyMap[event.key];
    if (next === undefined) return;
    event.preventDefault();
    this.select(this.tabs[next]);
    this.tabButtons()[next]?.nativeElement.focus();
  }

  protected openAccount(item: WorkItem): void {
    if (item.accountId !== null) void this.router.navigate(['/accounts', item.accountId]);
  }

  protected complete(item: WorkItem): void {
    // Not bound to this component's lifetime on purpose: cancelling the request would
    // skip the store's rollback. The HTTP call completes on its own.
    this.inbox.complete(item.id).subscribe({
      next: () => this.toasts.success(`“${item.type}” for ${item.account} marked as completed.`),
      // The error interceptor already shows a toast; the store rolled the change back.
      error: () => undefined,
    });
  }
}
