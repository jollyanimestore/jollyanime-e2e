import { test, expect } from '../src/fixtures';

const MAIN_MENU_LINKS = [
  { name: 'Our Work', path: '/pages/portfolio' },
  { name: 'Pricing', path: '/pages/mascot-costume-cost' },
  { name: 'About', path: '/pages/about' },
  { name: 'Blog', path: '/pages/blog-hub' },
];

const MAIN_MENU_DROPDOWNS = ['Mascot Costumes', 'Custom Plush', 'Shop'];

test.describe('Header @smoke @critical', () => {
  test('shows logo, cart, account and quote call to action', async ({ homePage, isMobile }) => {
    await homePage.goto();
    const { header } = homePage;
    await expect(header.logo).toBeVisible();
    await expect(header.cartLink).toBeVisible();
    await header.expectCartCount(0);
    if (!isMobile) {
      await expect(header.accountButton).toBeVisible();
      await expect(header.quoteCta).toBeVisible();
    }
  });

  test('logo returns to the homepage', async ({ page, notFoundPage }) => {
    await notFoundPage.goto();
    await notFoundPage.header.logo.click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('cart link opens the cart', async ({ page, homePage }) => {
    await homePage.goto();
    await homePage.header.cartLink.click();
    await expect(page).toHaveURL(/\/cart$/);
  });
});

test.describe('Desktop main menu @critical', () => {
  test.skip(({ isMobile }) => isMobile, 'Desktop navigation only');

  for (const { name, path } of MAIN_MENU_LINKS) {
    test(`"${name}" opens ${path}`, async ({ page, homePage }) => {
      await homePage.goto();
      await homePage.header.navItem(name).click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    });
  }

  for (const name of MAIN_MENU_DROPDOWNS) {
    test(`"${name}" opens its dropdown`, async ({ homePage }) => {
      await homePage.goto();
      const trigger = homePage.header.navItem(name);
      await trigger.click();
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    });
  }
});

test.describe('Mobile menu @critical @mobile', () => {
  test.skip(({ isMobile }) => !isMobile, 'Mobile navigation only');

  test('hamburger opens the drawer with the main links', async ({ homePage }) => {
    await homePage.goto();
    await homePage.header.openMobileMenu();
    for (const path of ['/pages/portfolio', '/pages/about', '/pages/blog-hub', '/pages/contact']) {
      await expect(homePage.header.mobileDrawer.locator(`a[href$="${path}"]`).first()).toBeVisible();
    }
  });
});
