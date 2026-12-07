import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { CdkMenu, CdkMenuGroup, CdkMenuItemRadio, CdkMenuTrigger } from '@angular/cdk/menu';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';
import { Message, MessageStatus } from '../../../core/models/account-insights';
import { Skeleton } from '../../../shared/ui/skeleton';
import { StateMessage } from '../../../shared/ui/state-message';
import { AccountDetailStore } from '../data/account-detail-store';
import { MessageCard } from './message-card';

type StatusFilter = MessageStatus | 'all';
type MessageGroup = 'none' | 'status' | 'from';

const STATUS_LABELS: Record<MessageStatus, string> = {
  new: 'New',
  read: 'Read',
  responded: 'Responded',
};

@Component({
  selector: 'app-communication',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    CdkMenuTrigger,
    CdkMenu,
    CdkMenuGroup,
    CdkMenuItemRadio,
    MessageCard,
    Skeleton,
    StateMessage,
  ],
  styles: `
    :host {
      display: block;
    }
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-3);
      margin-bottom: var(--space-8);
    }
    .toolbar .input {
      width: 250px;
    }
    .group-title {
      margin: var(--space-2) var(--space-2) var(--space-3);
      color: var(--color-text-soft);
      font-size: var(--font-size-sm);
      text-transform: uppercase;
    }
    .columns {
      columns: 2 420px;
      column-gap: var(--space-4);
      padding: 0 var(--space-4);
    }
    .card {
      padding: var(--space-6) var(--space-4) var(--space-8);
    }
  `,
  template: `
    <section aria-labelledby="communication-title">
      <h2 id="communication-title" class="section-title">Communication</h2>
      <div class="card">
        <div class="toolbar">
          <label class="visually-hidden" for="message-search">Search messages</label>
          <input
            id="message-search"
            class="input input--sm"
            type="search"
            placeholder="Search"
            [formControl]="search"
          />
          <button type="button" class="btn btn--outline" [cdkMenuTriggerFor]="filterMenu">
            Filter
            @let current = status();
            @if (current !== 'all') {
              <span class="visually-hidden">, {{ statusLabels[current] }}</span>
            }
          </button>
          <button type="button" class="btn btn--outline" [cdkMenuTriggerFor]="groupMenu">
            Group
          </button>
        </div>

        @if (store.messagesStatus() === 'loading' && !store.messages().length) {
          <div class="columns">
            @for (i of [1, 2]; track i) {
              <app-skeleton height="180px" radius="24px" />
            }
          </div>
        } @else if (store.messagesStatus() === 'error') {
          <app-state-message
            kind="error"
            [message]="store.messagesError() ?? ''"
            [retryable]="true"
            (retry)="store.refresh()"
          />
        } @else {
          @for (group of groups(); track group.key) {
            @if (group.label) {
              <h3 class="group-title">{{ group.label }} · {{ group.messages.length }}</h3>
            }
            <div class="columns" role="list">
              @for (message of group.messages; track message.id) {
                <app-message-card role="listitem" [message]="message" />
              }
            </div>
          } @empty {
            <app-state-message message="No messages match your search." />
          }
        }
      </div>
    </section>

    <ng-template #filterMenu>
      <div class="menu" cdkMenu>
        <p class="menu__label">Status</p>
        <div cdkMenuGroup>
          @for (option of statusOptions; track option) {
            <button
              type="button"
              class="menu__item"
              cdkMenuItemRadio
              [cdkMenuItemChecked]="status() === option"
              (cdkMenuItemTriggered)="status.set(option)"
            >
              <span class="menu__check" aria-hidden="true">{{
                status() === option ? '✓' : ''
              }}</span>
              {{ option === 'all' ? 'All messages' : statusLabels[option] }}
            </button>
          }
        </div>
      </div>
    </ng-template>

    <ng-template #groupMenu>
      <div class="menu" cdkMenu>
        <p class="menu__label">Group by</p>
        <div cdkMenuGroup>
          @for (option of groupOptions; track option.value) {
            <button
              type="button"
              class="menu__item"
              cdkMenuItemRadio
              [cdkMenuItemChecked]="group() === option.value"
              (cdkMenuItemTriggered)="group.set(option.value)"
            >
              <span class="menu__check" aria-hidden="true">{{
                group() === option.value ? '✓' : ''
              }}</span>
              {{ option.label }}
            </button>
          }
        </div>
      </div>
    </ng-template>
  `,
})
export class Communication {
  protected readonly store = inject(AccountDetailStore);
  protected readonly statusLabels = STATUS_LABELS;
  protected readonly statusOptions: StatusFilter[] = ['all', 'new', 'read', 'responded'];
  protected readonly groupOptions: { value: MessageGroup; label: string }[] = [
    { value: 'none', label: 'No grouping' },
    { value: 'status', label: 'Status' },
    { value: 'from', label: 'Sender' },
  ];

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
  protected readonly status = signal<StatusFilter>('all');
  protected readonly group = signal<MessageGroup>('none');

  protected readonly filtered = computed(() => {
    const term = this.term();
    const status = this.status();
    const sending = this.store.sendingReplyIds();
    return this.store.messages().filter(
      (m) =>
        // A message whose reply is in flight stays put, so its draft and errors stay visible.
        (status === 'all' || m.status === status || sending.has(m.id)) &&
        (!term || `${m.subject} ${m.from} ${m.body}`.toLowerCase().includes(term)),
    );
  });

  protected readonly groups = computed(() => {
    const messages = this.filtered();
    const group = this.group();
    if (!messages.length) return [];
    if (group === 'none') return [{ key: 'all', label: '', messages }];
    const buckets = new Map<string, Message[]>();
    for (const message of messages) {
      const key = group === 'status' ? STATUS_LABELS[message.status] : message.from;
      buckets.set(key, [...(buckets.get(key) ?? []), message]);
    }
    return [...buckets.entries()].map(([key, items]) => ({ key, label: key, messages: items }));
  });
}
