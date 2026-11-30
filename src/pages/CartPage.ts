import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { byTestId } from '../utils/locators';

export class CartPage extends BasePage {
  readonly path = '/cart';
  readonly lineItems: Locator;
  readonly checkout: Locator;
  readonly total: Locator;
  readonly emptyState: Locator;

  constructor(page: Page) {
    super(page);
    this.lineItems = page.getByTestId('cart-line-item').or(page.locator('.cart-items-card .cart-item'));
    this.checkout = byTestId(page, 'cart-checkout', page.getByRole('link', { name: /proceed to checkout/i }));
    this.total = byTestId(page, 'cart-total', page.locator('.cart-summary__total'));
    this.emptyState = byTestId(page, 'cart-empty', page.getByRole('heading', { name: /your cart is empty/i }));
  }

  lineItem(productTitle: string): Locator {
    return this.lineItems.filter({ hasText: productTitle });
  }

  quantityOf(line: Locator): Locator {
    return line.getByTestId('cart-line-quantity').or(line.locator('.cart-qty__val'));
  }

  increase(line: Locator): Locator {
    return line.getByTestId('cart-line-increase').or(line.getByRole('link', { name: 'Increase quantity' }));
  }

  decrease(line: Locator): Locator {
    return line.getByTestId('cart-line-decrease').or(line.getByRole('link', { name: 'Decrease quantity' }));
  }

  remove(line: Locator): Locator {
    return line.getByTestId('cart-line-remove').or(line.getByRole('link', { name: 'Remove', exact: true }));
  }

  /** Clears the cart through Shopify's AJAX API; much faster than clicking through the UI. */
  async clear(): Promise<void> {
    await this.page.request.post('/cart/clear.js');
  }

  async expectLoaded(): Promise<void> {
    await super.expectLoaded();
    await expect(this.page).toHaveURL(/\/cart/);
  }
}
