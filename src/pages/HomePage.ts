import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export type ProductType = 'mascot' | 'plush' | 'other';

export class HomePage extends BasePage {
  readonly path = '/';
  readonly heroHeading: Locator;
  readonly quoteStarter: Locator;
  readonly quoteStarterSubmit: Locator;
  readonly audienceSelect: Locator;

  constructor(page: Page) {
    super(page);
    this.heroHeading = page.getByRole('main').getByRole('heading', { level: 1 });
    this.quoteStarter = page.getByTestId('home-quote-starter');
    this.quoteStarterSubmit = page.getByTestId('home-quote-submit');
    this.audienceSelect = page.getByTestId('home-quote-segment');
  }

  /** The clickable card for a product type (the radio input itself is visually hidden). */
  productTypeOption(type: ProductType): Locator {
    return this.page.getByTestId(`home-quote-type-${type}`);
  }

  async expectLoaded(): Promise<void> {
    await super.expectLoaded();
    await expect(this.page).toHaveTitle(/JollyAnime/);
    await expect(this.heroHeading).toBeVisible();
  }
}
