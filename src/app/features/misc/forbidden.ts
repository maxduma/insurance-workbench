import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Session } from '../../core/auth/session';

@Component({
  selector: 'app-forbidden',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  styleUrl: './misc-page.scss',
  template: `
    <section class="card misc" aria-labelledby="forbidden-title">
      <h2 id="forbidden-title" class="section-title">Access restricted</h2>
      <p class="muted">
        Account details are available to underwriters only. You are using the mock
        <strong>{{ session.role() }}</strong> role.
      </p>
      <div class="misc__actions">
        <button type="button" class="btn btn--primary" (click)="becomeUnderwriter()">
          Switch to underwriter
        </button>
        <a class="btn btn--ghost" routerLink="/dashboard">Back to dashboard</a>
      </div>
    </section>
  `,
})
export class Forbidden {
  /** Attempted URL, bound from the `from` query param. */
  readonly from = input<string | undefined>();
  protected readonly session = inject(Session);
  private readonly router = inject(Router);

  protected becomeUnderwriter(): void {
    this.session.role.set('underwriter');
    const target = this.from();
    void this.router.navigateByUrl(target?.startsWith('/') ? target : '/dashboard');
  }
}
