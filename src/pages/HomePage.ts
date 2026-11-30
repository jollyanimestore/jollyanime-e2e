import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly path = '/';
  readonly heroHeading: Locator;
  readonly quoteStarter: Locator;
  readonly quoteStarterSubmit: Locator;
  readonly audienceSelect: Locator;

  constructor(page: Page) {
    super(page);
    this.heroHeading = page.getByRole('heading', { level: 1 });
    this.quoteStarter = page.getByRole('group', { name: 'What do you need?' });
    this.quoteStarterSubmit = page.getByRole('button', { name: 'Get my free quote' });
    this.audienceSelect = page.getByRole('combobox', { name: 'Who is it for?' });
  }

  productTypeOption(name: RegExp): Locator {
    return this.quoteStarter.getByRole('radio', { name });
  }

  async expectLoaded(): Promise<void> {
    await super.expectLoaded();
    await expect(this.page).toHaveTitle(/JollyAnime/);
    await expect(this.heroHeading).toBeVisible();
  }
}
