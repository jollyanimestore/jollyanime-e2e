import { test, expect } from '../src/fixtures';

test.describe('Homepage @smoke @critical', () => {
  test('loads with title, hero and no server error', async ({ homePage }) => {
    const response = await homePage.goto();
    expect(response?.status()).toBeLessThan(400);
    await homePage.expectLoaded();
  });

  test('has no uncaught JavaScript errors', async ({ page, homePage }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await homePage.goto();
    await page.waitForLoadState('load');
    expect(errors, `uncaught errors:\n${errors.join('\n')}`).toEqual([]);
  });

  test('quote starter form sends the visitor to the quote page with their choices', async ({ page, homePage }) => {
    await homePage.goto();
    await homePage.productTypeOption('plush').click();
    await homePage.audienceSelect.selectOption({ label: 'For a sports team or league' });
    await homePage.quoteStarterSubmit.click();

    await expect(page).toHaveURL(/\/pages\/quote\?.*type=plush/);
    await expect(page).toHaveURL(/segment=home-sports/);
  });
});
