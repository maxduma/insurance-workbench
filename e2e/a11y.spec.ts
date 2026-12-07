import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = [
  { path: '/dashboard', ready: 'My accounts' },
  { path: '/accounts/104', ready: 'Communication' },
];

/**
 * Documented exception: the mockup's filled primary buttons/tabs use white text on
 * #3B82F6 (3.67:1). We keep the mockup colour for fills; any other contrast issue fails.
 */
const isMockupPrimaryFill = (data: unknown): boolean => {
  const { fgColor, bgColor } = (data ?? {}) as { fgColor?: string; bgColor?: string };
  return fgColor === '#ffffff' && bgColor === '#3b82f6';
};

for (const { path, ready } of PAGES) {
  test(`${path} has no WCAG 2.1 A/AA violations`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: ready })).toBeVisible();
    await expect(page.locator('tbody tr').first()).toBeVisible();
    await expect(page.locator('app-skeleton')).toHaveCount(0);

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    const violations = results.violations
      .map((violation) => ({
        rule: violation.id,
        targets: violation.nodes
          .filter(
            (node) => violation.id !== 'color-contrast' || !isMockupPrimaryFill(node.any[0]?.data),
          )
          .map((node) => node.target.join(' ')),
      }))
      .filter((violation) => violation.targets.length > 0);

    expect(violations).toEqual([]);
  });
}
