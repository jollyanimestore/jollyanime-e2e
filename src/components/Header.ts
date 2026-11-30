import { expect, type Locator, type Page } from '@playwright/test';
import { byTestId } from '../utils/locators';

export class Header {
  readonly root: Locator;
  readonly logo: Locator;
  readonly nav: Locator;
  readonly cartLink: Locator;
  readonly accountButton: Locator;
  readonly quoteCta: Locator;
  readonly menuToggle: Locator;
  readonly mobileDrawer: Locator;

  constructor(private readonly page: Page) {
    this.root = byTestId(page, 'site-header', page.getByRole('banner'));
    this.logo = byTestId(this.root, 'header-logo', this.root.getByRole('link', { name: /home/i }));
    this.nav = byTestId(this.root, 'header-nav', this.root.getByRole('navigation', { name: 'Main navigation' }));
    this.cartLink = byTestId(this.root, 'header-cart-link', this.root.getByRole('link', { name: /^Cart \(/ }));
    this.accountButton = byTestId(
      this.root,
      'header-account-button',
      this.root.getByRole('button', { name: /sign in|account/i }),
    );
    this.quoteCta = byTestId(this.root, 'header-quote-cta', this.root.getByRole('link', { name: /get a free quote/i }));
    this.menuToggle = byTestId(
      this.root,
      'header-menu-toggle',
      this.root.getByRole('button', { name: /toggle navigation menu/i }),
    );
    this.mobileDrawer = byTestId(page, 'mobile-drawer', page.locator('#mobDrawer'));
  }

  /** A top-level item in the main menu: a link, or a button that opens a dropdown. */
  navItem(name: string | RegExp): Locator {
    return this.nav.getByRole('link', { name, exact: typeof name === 'string' }).or(
      this.nav.getByRole('button', { name, exact: typeof name === 'string' }),
    );
  }

  /** Number of items in the cart, read from the cart link's accessible name "Cart (N items)". */
  async cartCount(): Promise<number> {
    const label = (await this.cartLink.getAttribute('aria-label')) ?? (await this.cartLink.innerText());
    const match = label.match(/\d+/);
    if (!match) throw new Error(`Could not read cart count from "${label}"`);
    return Number(match[0]);
  }

  async expectCartCount(count: number): Promise<void> {
    await expect(this.cartLink).toHaveAccessibleName(new RegExp(`Cart \\(${count} items?\\)`));
  }

  async openMobileMenu(): Promise<void> {
    await this.menuToggle.click();
    await expect(this.menuToggle).toHaveAttribute('aria-expanded', 'true');
    await expect(this.mobileDrawer).toHaveAttribute('aria-hidden', 'false');
  }
}
