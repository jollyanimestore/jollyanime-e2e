import { expect, type Locator, type Page } from '@playwright/test';

export class Header {
  readonly root: Locator;
  readonly logo: Locator;
  readonly nav: Locator;
  readonly cartLink: Locator;
  readonly cartCount: Locator;
  readonly accountButton: Locator;
  readonly quoteCta: Locator;
  readonly menuToggle: Locator;
  readonly mobileDrawer: Locator;

  constructor(page: Page) {
    this.root = page.getByTestId('site-header');
    this.logo = page.getByTestId('header-logo');
    this.nav = page.getByTestId('header-nav');
    this.cartLink = page.getByTestId('header-cart-link');
    this.cartCount = page.getByTestId('header-cart-count');
    this.accountButton = page.getByTestId('header-account-button');
    this.quoteCta = page.getByTestId('header-quote-cta');
    this.menuToggle = page.getByTestId('header-menu-toggle');
    this.mobileDrawer = page.getByTestId('mobile-drawer');
  }

  /** A top-level main-menu item (link, or button that opens a dropdown), by its visible label. */
  navItem(name: string): Locator {
    return this.nav
      .getByRole('link', { name, exact: true })
      .or(this.nav.getByRole('button', { name, exact: true }));
  }

  /** The badge is only rendered when the cart has items. */
  async expectCartCount(count: number): Promise<void> {
    if (count === 0) await expect(this.cartCount).toHaveCount(0);
    else await expect(this.cartCount).toHaveText(String(count));
  }

  async openMobileMenu(): Promise<void> {
    await this.menuToggle.click();
    await expect(this.menuToggle).toHaveAttribute('aria-expanded', 'true');
    await expect(this.mobileDrawer).toHaveAttribute('aria-hidden', 'false');
  }
}
