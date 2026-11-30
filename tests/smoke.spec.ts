import { test, expect } from '@playwright/test';

test.describe('Homepage smoke @smoke', () => {
  test('loads successfully with a JollyAnime title', async ({ page }) => {
    const response = await page.goto('/');
    expect(response, 'homepage should return a response').not.toBeNull();
    expect(response!.status(), 'homepage should not return an error status').toBeLessThan(400);
    await expect(page).toHaveTitle(/jolly\s*anime/i);
  });

  test('shows the header with logo and navigation', async ({ page, isMobile }) => {
    await page.goto('/');

    const header = page.locator('header').first();
    await expect(header).toBeVisible();

    // Logo: a home link or image inside the header.
    const logo = header
      .locator('a[href="/"], a[href$="jollyanime.com/"], img[alt*="jolly" i], [class*="logo" i]')
      .first();
    await expect(logo).toBeVisible();

    // Desktop shows nav links; mobile usually collapses them behind a menu button.
    if (isMobile) {
      const menuButton = header
        .getByRole('button', { name: /menu|navigation|open/i })
        .or(header.locator('[aria-controls*="menu" i], [class*="hamburger" i], [class*="menu-toggle" i]'))
        .first();
      await expect(menuButton).toBeVisible();
    } else {
      // The header also holds hidden links (e.g. the mobile drawer), so only count visible ones.
      const navLinks = page
        .locator('header nav a, nav[aria-label] a, header [role="navigation"] a')
        .filter({ visible: true });
      await expect(navLinks.first()).toBeVisible();
      expect(await navLinks.count()).toBeGreaterThan(1);
    }
  });

  test('has no uncaught page errors on load', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto('/', { waitUntil: 'load' });
    expect(errors, `uncaught errors:\n${errors.join('\n')}`).toEqual([]);
  });
});
