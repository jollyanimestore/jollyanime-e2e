import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { byTestId } from '../utils/locators';

export class CollectionPage extends BasePage {
  readonly path = '/collections/all';
  readonly grid: Locator;
  readonly productCards: Locator;

  constructor(page: Page) {
    super(page);
    this.grid = byTestId(page, 'product-grid', page.locator('#sh-grid'));
    this.productCards = this.grid.getByTestId('product-card').or(this.grid.getByRole('listitem'));
  }

  cardTitleLink(card: Locator): Locator {
    return card.getByTestId('product-card-title').or(card.locator('a.sh-card__title'));
  }

  async expectLoaded(): Promise<void> {
    await super.expectLoaded();
    await expect(this.productCards.first()).toBeVisible();
  }
}
