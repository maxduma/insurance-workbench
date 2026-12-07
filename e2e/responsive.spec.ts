import { expect, test } from '@playwright/test';

const PAGES = [
  { path: '/dashboard', ready: 'My accounts' },
  { path: '/accounts/103', ready: 'Policies' },
];

for (const width of [768, 1024, 1280]) {
  for (const { path, ready } of PAGES) {
    test(`${path} fits a ${width}px viewport`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await expect(page.getByRole('heading', { name: ready }).first()).toBeVisible();
      await expect(page.locator('tbody tr').first()).toBeVisible();

      // Wide tables may scroll inside their own container, but no section may be wider
      // than the page: the shell clips horizontal overflow, so it would be unreachable.
      const overflow = await page.evaluate(() => {
        const main = document.querySelector('main') as HTMLElement;
        const limit = main.getBoundingClientRect().right + 1;
        return [...main.querySelectorAll<HTMLElement>('section, .card')]
          .filter((el) => el.getBoundingClientRect().right > limit)
          .map((el) => el.getAttribute('aria-labelledby') ?? el.className);
      });
      expect(overflow).toEqual([]);
    });
  }
}
