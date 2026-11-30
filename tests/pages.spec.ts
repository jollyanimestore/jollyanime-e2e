import { test, expect } from '../src/fixtures';

// Pages customers land on from ads, search and the menu. A broken one costs leads.
const KEY_PAGES = [
  '/pages/quote',
  '/pages/portfolio',
  '/pages/mascot-costume-cost',
  '/pages/about',
  '/pages/contact',
  '/pages/faq',
  '/pages/blog-hub',
  '/pages/corporate-mascot-costumes',
  '/pages/sports-mascot-costumes',
  '/pages/school-mascot-costumes',
  '/pages/plush-toy-manufacturer',
  '/collections/all',
  '/cart',
];

test.describe('Key pages respond @critical', () => {
  test.skip(({ isMobile }) => isMobile, 'HTTP-only check; one browser is enough');

  for (const path of KEY_PAGES) {
    test(`${path} returns 200`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status(), `${path} status`).toBe(200);
    });
  }
});

test.describe('Quote page @critical', () => {
  test('quote form is ready to fill in', async ({ quotePage }) => {
    await quotePage.goto();
    await quotePage.expectLoaded();
    await expect(quotePage.projectType).toBeVisible();
  });
});

test.describe('404 page @critical', () => {
  test('unknown URL returns 404 with a way back home', async ({ page, notFoundPage }) => {
    const response = await notFoundPage.goto();
    expect(response?.status()).toBe(404);
    await notFoundPage.expectLoaded();
    await notFoundPage.backHome.click();
    await expect(page).toHaveURL(/\/$/);
  });
});
