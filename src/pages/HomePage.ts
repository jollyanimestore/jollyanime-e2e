import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly path = '/';
  readonly heroQuoteCta: Locator;

  constructor(page: Page) {
    super(page);
    this.heroQuoteCta = page.getByTestId('home-hero-quote');
  }

  async expectLoaded(): Promise<void> {
    await super.expectLoaded();
    await expect(this.page).toHaveTitle(/JollyAnime/);
    await expect(this.heroQuoteCta).toBeVisible();
  }
}
