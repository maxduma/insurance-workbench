import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Icon, IconName } from '../../shared/ui/icon';

interface NavItem {
  label: string;
  path: string;
  icon: IconName;
  exact?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: '/dashboard', icon: 'home', exact: true },
  { label: 'Accounts', path: '/accounts', icon: 'database' },
  { label: 'Brokers', path: '/brokers', icon: 'users' },
  { label: 'Submissions', path: '/submissions', icon: 'file' },
  { label: 'Organizations', path: '/organizations', icon: 'building' },
  { label: 'Goals & Rules', path: '/goals', icon: 'target' },
  { label: 'Admin', path: '/admin', icon: 'key' },
];

@Component({
  selector: 'app-main-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, Icon],
  styleUrl: './main-nav.scss',
  template: `
    <nav class="nav" aria-label="Main">
      <ul #scroller class="nav__list" (scroll)="updateOverflow()">
        @for (item of items; track item.path) {
          <li>
            <a
              class="nav__tab"
              [routerLink]="item.path"
              routerLinkActive="is-active"
              [routerLinkActiveOptions]="{ exact: !!item.exact }"
              ariaCurrentWhenActive="page"
            >
              <app-icon [name]="item.icon" [size]="22" />
              <span>{{ item.label }}</span>
            </a>
          </li>
        }
      </ul>
      @if (canScrollBack() || canScrollForward()) {
        <div class="nav__arrows">
          <button
            type="button"
            class="nav__arrow"
            aria-label="Scroll navigation left"
            [disabled]="!canScrollBack()"
            (click)="scroll(-1)"
          >
            <app-icon name="arrow-left" />
          </button>
          <button
            type="button"
            class="nav__arrow"
            aria-label="Scroll navigation right"
            [disabled]="!canScrollForward()"
            (click)="scroll(1)"
          >
            <app-icon name="arrow-right" />
          </button>
        </div>
      }
    </nav>
  `,
})
export class MainNav {
  protected readonly items = NAV_ITEMS;
  protected readonly canScrollBack = signal(false);
  protected readonly canScrollForward = signal(false);
  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new ResizeObserver(() => this.updateOverflow());
      observer.observe(this.scroller().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
      this.updateOverflow();
    });
  }

  protected scroll(direction: 1 | -1): void {
    const el = this.scroller().nativeElement;
    el.scrollBy({ left: direction * el.clientWidth * 0.6, behavior: 'smooth' });
  }

  protected updateOverflow(): void {
    const el = this.scroller().nativeElement;
    this.canScrollBack.set(el.scrollLeft > 1);
    this.canScrollForward.set(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }
}
