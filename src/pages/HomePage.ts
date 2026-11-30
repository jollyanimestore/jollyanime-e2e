import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { byTestId } from '../utils/locators';

export class HomePage extends BasePage {
  readonly path = '/';
  readonly heroHeading: Locator;
  readonly quoteStarter: Locator;
  readonly quoteStarterSubmit: Locator;
  readonly audienceSelect: Locator;

  constructor(page: Page) {
    super(page);
    this.heroHeading = page.getByRole('heading', { level: 1 });
    this.quoteStarter = byTestId(page, 'home-quote-starter', page.locator('form').filter({
      has: page.getByRole('group', { name: 'What do you need?' }),
    }));
    this.quoteStarterSubmit = byTestId(
      page,
      'home-quote-submit',
      this.quoteStarter.getByRole('button', { name: 'Get my free quote' }),
    );
    this.audienceSelect = byTestId(page, 'home-quote-segment', page.getByRole('combobox', { name: 'Who is it for?' }));
  }

  /** The clickable card for a product type. The radio input itself is visually hidden. */
  productTypeOption(type: 'mascot' | 'plush' | 'other'): Locator {
    const labels = { mascot: 'Mascot costume', plush: 'Custom plush', other: 'Other custom merch' };
    return byTestId(
      this.page,
      `home-quote-type-${type}`,
      this.quoteStarter.locator('label').filter({ has: this.page.getByRole('radio', { name: labels[type] }) }),
    );
  }

  async expectLoaded(): Promise<void> {
    await super.expectLoaded();
    await expect(this.page).toHaveTitle(/JollyAnime/);
    await expect(this.heroHeading).toBeVisible();
  }
}
