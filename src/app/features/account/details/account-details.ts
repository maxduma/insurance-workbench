import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { StateMessage } from '../../../shared/ui/state-message';
import { DETAIL_SECTIONS } from './account-details.config';
import { WinnabilityPanel } from './winnability-panel';

@Component({
  selector: 'app-account-details',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StateMessage, WinnabilityPanel],
  styleUrl: './account-details.scss',
  template: `
    <section aria-labelledby="details-title">
      <h2 id="details-title" class="section-title">Account Details</h2>
      <div class="card details">
        <nav class="side" aria-label="Account details sections">
          @for (section of sections; track section.id) {
            <div class="group" [class.is-open]="expanded().has(section.id)">
              <button
                type="button"
                class="group__toggle"
                [attr.aria-expanded]="expanded().has(section.id)"
                [attr.aria-controls]="'details-group-' + section.id"
                (click)="toggle(section.id)"
              >
                <span>{{ section.label }}</span>
                <span class="group__count" [attr.aria-label]="section.items.length + ' items'">{{
                  section.items.length
                }}</span>
              </button>
              @if (expanded().has(section.id)) {
                <ul [id]="'details-group-' + section.id" class="group__items">
                  @for (item of section.items; track item.id) {
                    <li>
                      <button
                        type="button"
                        class="group__item"
                        [class.is-selected]="selected() === item.id"
                        [attr.aria-current]="selected() === item.id ? 'true' : null"
                        (click)="selected.set(item.id)"
                      >
                        {{ item.label }}
                      </button>
                    </li>
                  }
                </ul>
              }
            </div>
          }
        </nav>

        <div class="content" aria-live="polite">
          @if (selected() === 'winnability') {
            <app-winnability-panel />
          } @else {
            <h3 class="content__title">{{ selectedLabel() }}</h3>
            <app-state-message message="This analysis is outside the scope of the assignment." />
          }
        </div>
      </div>
    </section>
  `,
})
export class AccountDetails {
  protected readonly sections = DETAIL_SECTIONS;
  protected readonly selected = signal('winnability');
  protected readonly expanded = signal<ReadonlySet<string>>(new Set(['decision']));

  protected selectedLabel(): string {
    return (
      DETAIL_SECTIONS.flatMap((s) => s.items).find((i) => i.id === this.selected())?.label ?? ''
    );
  }

  /** Called by the page for "See all factors" / "View trend" links. */
  showWinnability(): void {
    this.expanded.update((set) => new Set(set).add('decision'));
    this.selected.set('winnability');
  }

  protected toggle(id: string): void {
    this.expanded.update((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
}
