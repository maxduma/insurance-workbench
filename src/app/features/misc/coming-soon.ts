import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-coming-soon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  styleUrl: './misc-page.scss',
  template: `
    <section class="card misc">
      <h2 class="section-title">{{ heading() }}</h2>
      <p class="muted">
        This section is outside the scope of the assignment and is not implemented yet.
      </p>
      <a class="btn btn--primary" routerLink="/dashboard">Back to dashboard</a>
    </section>
  `,
})
export class ComingSoon {
  /** Bound from route data via withComponentInputBinding(). */
  readonly heading = input('Coming soon');
}
