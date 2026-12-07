import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { WorkItem } from '../../../core/models/work-item';
import { WorkQueue } from './work-queue';

const item = (
  id: number,
  queue: WorkItem['queue'],
  account: string,
  status: WorkItem['status'] = 'New',
): WorkItem => ({
  id,
  originator: 'Sam Masters',
  account,
  line: 'Cyber Liability',
  type: 'Underwriter Referral',
  status,
  created: '2025-04-16',
  due: '2025-04-30',
  queue,
  accountId: 100 + id,
  priority: 'Normal',
});

const ITEMS = [
  item(1, 'assigned', 'NAMEX Tech Solutions'),
  item(2, 'assigned', 'Alliance Healthcare Systems', 'Completed'),
  item(3, 'pending', 'NorthStar Financial Group', 'Pending Review'),
  item(4, 'referral', 'Polaris Shipping AS'),
];

async function setup() {
  localStorage.clear();
  const view = await render(WorkQueue, {
    routes: [{ path: '**', children: [] }],
    providers: [provideHttpClient(), provideHttpClientTesting()],
  });
  const backend = TestBed.inject(HttpTestingController);
  backend.expectOne((r) => r.url === '/api/workQueue').flush(ITEMS);
  backend
    .match((r) => r.url === '/api/me')
    .forEach((r) => r.flush({ id: 1, firstName: 'Arthur', lastName: 'Reed' }));
  await view.fixture.whenStable();
  return { ...view, user: userEvent.setup(), router: TestBed.inject(Router) };
}

describe('WorkQueue', () => {
  it('shows derived counters per tab and the assigned items by default', async () => {
    await setup();
    expect(
      screen.getByRole('tab', { name: 'Assigned to me (2)' }).getAttribute('aria-selected'),
    ).toBe('true');
    expect(screen.getByRole('tab', { name: 'Pending Review (1)' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Referrals (1)' })).toBeTruthy();
    expect(screen.getByText('NAMEX Tech Solutions')).toBeTruthy();
    expect(screen.queryByText('Polaris Shipping AS')).toBeNull();
  });

  it('switches tabs on click and mirrors the tab in the URL', async () => {
    const { user, router, fixture } = await setup();
    await user.click(screen.getByRole('tab', { name: /Referrals/ }));
    await fixture.whenStable();

    expect(router.url).toBe('/?wq=referral');
    expect(screen.getByText('Polaris Shipping AS')).toBeTruthy();
    expect(screen.queryByText('NAMEX Tech Solutions')).toBeNull();
  });

  it('supports arrow-key navigation between tabs', async () => {
    const { user, fixture } = await setup();
    screen.getByRole('tab', { name: /Assigned to me/ }).focus();
    await user.keyboard('{ArrowRight}');
    await fixture.whenStable();

    const pending = screen.getByRole('tab', { name: /Pending Review/ });
    expect(document.activeElement).toBe(pending);
    expect(pending.getAttribute('aria-selected')).toBe('true');
    expect(pending.getAttribute('tabindex')).toBe('0');
  });
});
