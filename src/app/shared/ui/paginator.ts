import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Icon } from './icon';

@Component({
  selector: 'app-paginator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: flex-end;
      gap: var(--space-4);
      color: var(--color-text-muted);
      font-size: var(--font-size-sm);
    }
    label {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
    }
    select {
      min-height: 28px;
      padding: 0 var(--space-2);
      border-radius: var(--radius-sm);
      border: 1px solid var(--color-border);
      background: var(--color-surface-muted);
    }
    .pages {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1);
    }
  `,
  template: `
    <label>
      Rows per page
      <select [value]="size()" (change)="onSize($event)">
        @for (option of sizes(); track option) {
          <option [value]="option" [selected]="option === size()">{{ option }}</option>
        }
      </select>
    </label>
    <span aria-live="polite">{{ rangeLabel() }}</span>
    <div class="pages">
      <button
        type="button"
        class="icon-btn"
        aria-label="Previous page"
        [disabled]="page() <= 1"
        (click)="pageChange.emit(page() - 1)"
      >
        <app-icon name="chevron-left" />
      </button>
      <span>Page {{ page() }} of {{ pageCount() }}</span>
      <button
        type="button"
        class="icon-btn"
        aria-label="Next page"
        [disabled]="page() >= pageCount()"
        (click)="pageChange.emit(page() + 1)"
      >
        <app-icon name="chevron-right" />
      </button>
    </div>
  `,
})
export class Paginator {
  readonly page = input.required<number>();
  readonly size = input.required<number>();
  readonly total = input.required<number>();
  readonly sizes = input<readonly number[]>([5, 10, 20]);
  readonly pageChange = output<number>();
  readonly sizeChange = output<number>();

  protected readonly pageCount = computed(() => Math.max(1, Math.ceil(this.total() / this.size())));
  protected readonly rangeLabel = computed(() => {
    if (!this.total()) return '0 results';
    const start = (this.page() - 1) * this.size() + 1;
    const end = Math.min(this.total(), this.page() * this.size());
    return `${start}–${end} of ${this.total()}`;
  });

  protected onSize(event: Event): void {
    this.sizeChange.emit(Number((event.target as HTMLSelectElement).value));
  }
}
