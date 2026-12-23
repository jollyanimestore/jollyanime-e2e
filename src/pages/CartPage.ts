import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  readonly path = '/cart';
  readonly items: Locator;
  readonly lineItems: Locator;
  readonly checkout: Locator;
  readonly total: Locator;
  readonly emptyState: Locator;

  constructor(page: Page) {
    super(page);
    this.items = page.getByTestId('cart-items');
    this.lineItems = this.items.getByTestId('cart-line-item');
    this.checkout = page.getByTestId('cart-checkout');
    this.total = page.getByTestId('cart-total');
    this.emptyState = page.getByTestId('cart-empty');
  }

  lineItem(productTitle: string): Locator {
    return this.lineItems.filter({ hasText: productTitle });
  }

  quantityOf(line: Locator): Locator {
    return line.getByTestId('cart-line-quantity');
  }

  priceOf(line: Locator): Locator {
    return line.getByTestId('cart-line-price');
  }

  increase(line: Locator): Locator {
    return line.getByTestId('cart-line-increase');
  }

  decrease(line: Locator): Locator {
    return line.getByTestId('cart-line-decrease');
  }

  remove(line: Locator): Locator {
    return line.getByTestId('cart-line-remove');
  }

  async expectLoaded(): Promise<void> {
    await super.expectLoaded();
    await expect(this.page).toHaveURL(/\/cart/);
  }
}
