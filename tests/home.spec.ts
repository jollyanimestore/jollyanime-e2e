import { test, expect } from '../src/fixtures';

test.describe('Lead funnel @critical @smoke', () => {
  test('homepage loads with header and quote call to action', async ({ homePage }) => {
    const response = await homePage.goto();
    expect(response?.status()).toBeLessThan(400);
    await homePage.expectLoaded();
    await expect(homePage.header.logo).toBeVisible();
    await expect(homePage.header.cartLink).toBeVisible();
  });

  test('hero "get a quote" button opens a ready quote form', async ({ page, homePage, quotePage }) => {
    await homePage.goto();
    await homePage.heroQuoteCta.click();
    await expect(page).toHaveURL(/\/pages\/quote/);
    await quotePage.expectReady();
  });

  test('mobile menu opens', async ({ homePage, isMobile }) => {
    test.skip(!isMobile, 'Mobile only');
    await homePage.goto();
    await homePage.header.openMobileMenu();
  });
});
