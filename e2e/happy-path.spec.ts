import { expect, test } from '@playwright/test';

test('underwriter finds an account, keeps filters on reload and adds a policy', async ({
  page,
}) => {
  await page.goto('/dashboard');
  await expect(page.getByText(/You have \d+ open tasks?\./)).toBeVisible();

  // Dashboard → My accounts search is mirrored in the URL and survives a reload.
  const accounts = page.getByRole('region', { name: 'My accounts' });
  await accounts.getByRole('searchbox', { name: 'Search accounts' }).fill('Maritime');
  await expect(page).toHaveURL(/[?&]q=Maritime/);
  const row = accounts.getByRole('row', { name: 'Maritime Logistics Corp, open account' });
  await expect(row).toBeVisible();

  await page.reload();
  await expect(accounts.getByRole('searchbox', { name: 'Search accounts' })).toHaveValue(
    'Maritime',
  );
  await expect(row).toBeVisible();

  // Account page is prefetched by the resolver.
  await row.click();
  await expect(page).toHaveURL(/\/accounts\/104$/);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Maritime Logistics Corp' }),
  ).toBeVisible();
  await expect(page.getByText('TOTAL (4)')).toBeVisible();

  // Add policy: async uniqueness check, then a successful optimistic save.
  await page.getByRole('button', { name: 'Add policy' }).click();
  const dialog = page.getByRole('dialog', { name: 'Add policy' });
  const policyNo = dialog.getByLabel('Policy number *');
  await policyNo.fill('MC-2026-0001');
  await expect(dialog.getByText('This policy number is already in use.')).toBeVisible();

  const newNumber = `ZZ-2026-${String(Math.floor(1000 + Math.random() * 9000))}`;
  await policyNo.fill(newNumber);
  await expect(dialog.getByText('✓ Available')).toBeVisible();
  await dialog.getByLabel('Line of business *').selectOption('Property');
  await dialog.getByLabel('Effective date').fill('2026-07-01');
  await dialog.getByLabel('Expiration date').fill('2027-06-30');
  await dialog.getByLabel('Renewal premium *').fill('64829');
  await dialog.getByRole('button', { name: 'Add policy' }).click();

  await expect(dialog).toBeHidden();
  await expect(page.getByText(`Policy ${newNumber} added.`)).toBeVisible();
  await expect(
    page.getByRole('cell', { name: `Property ${newNumber}`, exact: true }),
  ).toBeVisible();
  await expect(page.getByText('TOTAL (5)')).toBeVisible();
});

test('viewer role is kept out of account details by the guard', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('iw.role', 'viewer'));
  await page.goto('/accounts/104');
  await expect(page).toHaveURL(/\/forbidden\?from=%2Faccounts%2F104$/);
  await page.getByRole('button', { name: 'Switch to underwriter' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Maritime Logistics Corp' }),
  ).toBeVisible();
});

test('underwriter replies to a broker message without leaving the page', async ({ page }) => {
  await page.goto('/accounts/104');
  const card = page.locator('app-message-card').filter({ hasText: 'Policy Renewal' });
  await card.getByRole('button', { name: 'Reply' }).click();
  await page.evaluate(() => ((window as unknown as { marker: string }).marker = 'same-page'));

  await card.getByLabel('Your reply').fill('Thanks Michael, renewal options will follow today.');
  await card.getByRole('button', { name: 'Send reply' }).click();

  await expect(page.getByText('Reply sent to Michael Roberts.')).toBeVisible();
  await expect(card.getByText('Responded')).toBeVisible();
  await expect(card.getByLabel('Your reply')).toHaveCount(0);
  // A native form submit would have reloaded the page and dropped the marker.
  expect(await page.evaluate(() => (window as unknown as { marker?: string }).marker)).toBe(
    'same-page',
  );
});
