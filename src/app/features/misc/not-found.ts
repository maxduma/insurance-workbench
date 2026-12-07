import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  styleUrl: './misc-page.scss',
  template: `
    <section class="card misc">
      <h2 class="section-title">Page not found</h2>
      <p class="muted">The page you are looking for doesn't exist.</p>
      <a class="btn btn--primary" routerLink="/dashboard">Back to dashboard</a>
    </section>
  `,
})
export class NotFound {}
