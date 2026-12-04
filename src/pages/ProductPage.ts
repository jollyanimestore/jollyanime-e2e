import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductPage extends BasePage {
  readonly path = '/products';
  readonly title: Locator;
  readonly price: Locator;
  readonly gallery: Locator;
  readonly quantityInput: Locator;
  readonly quantityIncrease: Locator;
  readonly quantityDecrease: Locator;
  readonly addToCart: Locator;
  readonly soldOut: Locator;
  readonly requestQuote: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByTestId('product-title');
    this.price = page.getByTestId('product-price');
    this.gallery = page.getByTestId('product-gallery');
    this.quantityInput = page.getByTestId('product-quantity-input');
    this.quantityIncrease = page.getByTestId('product-quantity-increase');
    this.quantityDecrease = page.getByTestId('product-quantity-decrease');
    this.addToCart = page.getByTestId('product-add-to-cart');
    this.soldOut = page.getByTestId('product-sold-out');
    this.requestQuote = page.getByTestId('product-request-quote');
  }

  async open(handle: string) {
    return this.goto(`/products/${handle}`);
  }

  /**
   * Adds the current product to the cart; the theme posts the form and lands on /cart.
   * If a bot-protection interstitial swallows the POST (we end up on /cart/add), try once more.
   */
  async addToCartAndGoToCart(): Promise<void> {
    const productUrl = this.page.url();
    for (let attempt = 1; attempt <= 2; attempt++) {
      await this.addToCart.click();
      await this.page.waitForURL(/\/cart(\/add)?(\?|$)/, { timeout: 45_000 });
      if (!/\/cart\/add/.test(new URL(this.page.url()).pathname)) return;
      await this.page.goto(productUrl, { waitUntil: 'domcontentloaded' });
    }
    throw new Error('Add to cart did not reach /cart (request blocked by bot protection?)');
  }

  async expectLoaded(): Promise<void> {
    await super.expectLoaded();
    await expect(this.title).toBeVisible();
    await expect(this.price).toBeVisible();
  }
}
