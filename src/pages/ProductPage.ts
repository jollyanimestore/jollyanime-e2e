import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { byTestId } from '../utils/locators';

export class ProductPage extends BasePage {
  readonly path = '/products';
  readonly title: Locator;
  readonly price: Locator;
  readonly gallery: Locator;
  readonly quantityInput: Locator;
  readonly quantityIncrease: Locator;
  readonly quantityDecrease: Locator;
  readonly addToCart: Locator;

  constructor(page: Page) {
    super(page);
    this.title = byTestId(page, 'product-title', page.getByRole('heading', { level: 1 }));
    this.price = byTestId(page, 'product-price', page.locator('#pp-price'));
    this.gallery = byTestId(page, 'product-gallery', page.locator('.pp-gallery'));
    this.quantityInput = byTestId(page, 'product-quantity-input', page.locator('#pp-qty-input'));
    this.quantityIncrease = byTestId(
      page,
      'product-quantity-increase',
      page.locator('#pp-qty-plus'),
    );
    this.quantityDecrease = byTestId(
      page,
      'product-quantity-decrease',
      page.locator('#pp-qty-minus'),
    );
    this.addToCart = byTestId(page, 'product-add-to-cart', page.locator('#pp-atc-btn'));
  }

  async open(handle: string) {
    return this.goto(`/products/${handle}`);
  }

  /** Adds the current product to the cart. The theme posts the form and lands on /cart. */
  async addToCartAndGoToCart(): Promise<void> {
    await Promise.all([this.page.waitForURL(/\/cart(\?|$)/), this.addToCart.click()]);
  }

  async expectLoaded(): Promise<void> {
    await super.expectLoaded();
    await expect(this.title).toBeVisible();
    await expect(this.price).toBeVisible();
  }
}
