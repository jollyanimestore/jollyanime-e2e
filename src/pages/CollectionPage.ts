import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CollectionPage extends BasePage {
  readonly path = '/collections/all';
  readonly count: Locator;
  readonly grid: Locator;
  readonly productCards: Locator;

  constructor(page: Page) {
    super(page);
    this.count = page.getByTestId('collection-count');
    this.grid = page.getByTestId('product-grid');
    this.productCards = this.grid.getByTestId('product-card');
  }

  cardTitle(card: Locator): Locator {
    return card.getByTestId('product-card-title');
  }

  cardAddToCart(card: Locator): Locator {
    return card.getByTestId('product-card-add-to-cart');
  }

  async expectLoaded(): Promise<void> {
    await super.expectLoaded();
    await expect(this.productCards.first()).toBeVisible();
  }
}
