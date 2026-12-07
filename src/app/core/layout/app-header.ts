import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  CdkMenu,
  CdkMenuItemCheckbox,
  CdkMenuItemRadio,
  CdkMenuTrigger,
  CdkMenuGroup,
} from '@angular/cdk/menu';
import { ReferenceDataApi } from '../data/reference-data-api';
import { Role, ROLES, Session } from '../auth/session';
import { TaskInbox } from '../tasks/task-inbox';
import { Avatar } from '../../shared/ui/avatar';
import { initialsOf } from '../../shared/utils/format';
import { Icon } from '../../shared/ui/icon';

@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    CdkMenuTrigger,
    CdkMenu,
    CdkMenuGroup,
    CdkMenuItemRadio,
    CdkMenuItemCheckbox,
    Avatar,
    Icon,
  ],
  styleUrl: './app-header.scss',
  template: `
    <header class="header">
      <p class="header__greeting">
        Hi {{ firstName() }}, welcome!
        <!-- Hidden while loading or after a failed load: "0 open tasks" would be wrong. -->
        @if (inbox.status() === 'success' || inbox.items().length) {
          <span
            >You have {{ inbox.openCount() }} open
            {{ inbox.openCount() === 1 ? 'task' : 'tasks' }}.</span
          >
        }
      </p>

      <form class="header__search" role="search" (submit)="search($event)">
        <label for="global-search" class="visually-hidden">Search accounts</label>
        <app-icon name="search" [size]="18" />
        <input
          id="global-search"
          class="input"
          type="search"
          name="q"
          placeholder="Search"
          [(ngModel)]="query"
          autocomplete="off"
        />
      </form>

      <button
        type="button"
        class="header__avatar"
        [cdkMenuTriggerFor]="userMenu"
        [attr.aria-label]="
          initials() + ', account menu for ' + fullName() + ', role ' + session.role()
        "
      >
        <app-avatar [name]="fullName()" [size]="48" />
      </button>

      <ng-template #userMenu>
        <div class="menu" cdkMenu>
          <p class="menu__label">Mock role</p>
          <div cdkMenuGroup>
            @for (role of roles; track role) {
              <button
                type="button"
                class="menu__item"
                cdkMenuItemRadio
                [cdkMenuItemChecked]="session.role() === role"
                (cdkMenuItemTriggered)="setRole(role)"
              >
                <span class="menu__check" aria-hidden="true">{{
                  session.role() === role ? '✓' : ''
                }}</span>
                {{ role === 'underwriter' ? 'Underwriter (can edit)' : 'Viewer (read-only)' }}
              </button>
            }
          </div>
          <div class="menu__divider"></div>
          <button
            type="button"
            class="menu__item"
            cdkMenuItemCheckbox
            [cdkMenuItemChecked]="session.simulateFailures()"
            (cdkMenuItemTriggered)="session.simulateFailures.set(!session.simulateFailures())"
          >
            <span class="menu__check" aria-hidden="true">{{
              session.simulateFailures() ? '✓' : ''
            }}</span>
            Simulate API failures on save
          </button>
        </div>
      </ng-template>
    </header>
  `,
})
export class AppHeader {
  protected readonly session = inject(Session);
  protected readonly inbox = inject(TaskInbox);
  private readonly router = inject(Router);
  private readonly user = toSignal(inject(ReferenceDataApi).currentUser$, { initialValue: null });

  protected readonly roles = ROLES;
  protected query = '';
  protected readonly firstName = computed(() => this.user()?.firstName ?? 'there');
  /** Visible avatar text; it starts the button's accessible name (WCAG 2.5.3 label in name). */
  protected readonly initials = computed(() => initialsOf(this.fullName()));
  protected readonly fullName = computed(() => {
    const user = this.user();
    return user ? `${user.firstName} ${user.lastName}` : 'User';
  });

  protected search(event: Event): void {
    event.preventDefault();
    const q = this.query.trim();
    void this.router.navigate(['/accounts'], { queryParams: q ? { q } : {} });
  }

  protected setRole(role: Role): void {
    if (this.session.role() === role) return;
    this.session.role.set(role);
    // Re-run guards for the current URL so a viewer is moved off protected pages.
    void this.router.navigateByUrl(this.router.url, { onSameUrlNavigation: 'reload' });
  }
}
