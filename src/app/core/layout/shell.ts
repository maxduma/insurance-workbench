import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { distinctUntilChanged, filter, map, skip } from 'rxjs';
import { AppHeader } from './app-header';
import { MainNav } from './main-nav';

@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, AppHeader, MainNav],
  styleUrl: './shell.scss',
  template: `
    <a class="skip-link" href="#main-content">Skip to content</a>
    <div class="backdrop" aria-hidden="true">
      <span class="backdrop__dark"></span>
      <span class="backdrop__glow"></span>
    </div>
    <app-header />
    <div class="shell__body">
      <app-main-nav />
      <main #main id="main-content" class="shell__main" tabindex="-1">
        <router-outlet />
      </main>
    </div>
  `,
})
export class Shell {
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  constructor() {
    // Query-param updates (filters, sorting, paging) must not move the viewport,
    // so scroll + focus are reset only when the path itself changes.
    inject(Router)
      .events.pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        map((event) => event.urlAfterRedirects.split(/[?#]/)[0]),
        distinctUntilChanged(),
        skip(1),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        window.scrollTo({ top: 0 });
        this.main().nativeElement.focus({ preventScroll: true });
      });
  }
}
