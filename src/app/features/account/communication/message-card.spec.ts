import { signal } from '@angular/core';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { Observable, Subject, of, throwError } from 'rxjs';
import { ApiError } from '../../../core/http/api-error';
import { Message } from '../../../core/models/account-insights';
import { AccountDetailStore } from '../data/account-detail-store';
import { MessageCard } from './message-card';

const message: Message = {
  id: 7,
  accountId: 104,
  subject: 'Policy Renewal - Auto Insurance 5/15/25',
  from: 'Michael Roberts',
  sentAt: '2025-04-05T10:12:00Z',
  status: 'new',
  attachments: 3,
  body: 'Hello Arthur, the current policy expires soon.',
};

async function setup(reply: (m: Message, body: string) => Observable<void>) {
  const store = { canEdit: signal(true), reply: vi.fn(reply) };
  const submitted = vi.fn();
  const view = await render(MessageCard, {
    inputs: { message },
    providers: [{ provide: AccountDetailStore, useValue: store }],
  });
  // A native (page-reloading) submit would mean the Angular form isn't wired up.
  view.fixture.nativeElement.addEventListener('submit', (e: Event) => {
    if (!e.defaultPrevented) submitted();
  });
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'Reply' }));
  return { store, user, submitted, view };
}

describe('MessageCard reply form', () => {
  it('sends a valid reply through the store without a native form submit', async () => {
    const { store, user, submitted, view } = await setup(() => of(undefined));
    await user.type(screen.getByLabelText('Your reply'), '  Thanks, options coming today.  ');
    await user.click(screen.getByRole('button', { name: 'Send reply' }));
    await view.fixture.whenStable();

    expect(submitted).not.toHaveBeenCalled();
    expect(store.reply).toHaveBeenCalledTimes(1);
    expect(store.reply).toHaveBeenCalledWith(message, 'Thanks, options coming today.');
    expect(screen.queryByLabelText('Your reply')).toBeNull();
  });

  it('shows "Sending…" while the request is in flight', async () => {
    const pending = new Subject<void>();
    const { user, view } = await setup(() => pending);
    await user.type(screen.getByLabelText('Your reply'), 'Thanks, options coming today.');
    await user.click(screen.getByRole('button', { name: 'Send reply' }));
    await view.fixture.whenStable();

    expect(screen.getByRole('button', { name: /Sending/ }).hasAttribute('disabled')).toBe(true);
    pending.next();
    pending.complete();
  });

  it('keeps the draft and explains the failure when the API rejects the reply', async () => {
    const { user, view } = await setup(() =>
      throwError(() => new ApiError('The service is temporarily unavailable.', 503)),
    );
    await user.type(screen.getByLabelText('Your reply'), 'A draft that must survive.');
    await user.click(screen.getByRole('button', { name: 'Send reply' }));
    await view.fixture.whenStable();

    expect(screen.getByRole('alert').textContent).toContain('Your draft was kept.');
    expect((screen.getByLabelText('Your reply') as HTMLTextAreaElement).value).toBe(
      'A draft that must survive.',
    );
  });

  it('shows an inline error and does not call the API for a too-short reply', async () => {
    const { store, user, view } = await setup(() => of(undefined));
    await user.type(screen.getByLabelText('Your reply'), 'hi');
    await user.click(screen.getByRole('button', { name: 'Send reply' }));
    await view.fixture.whenStable();

    expect(store.reply).not.toHaveBeenCalled();
    expect(screen.getByText('Reply must be at least 10 characters.')).toBeTruthy();
  });
});
