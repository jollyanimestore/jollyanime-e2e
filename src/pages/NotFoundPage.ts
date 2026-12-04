import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class NotFoundPage extends BasePage {
  readonly path = '/this-page-does-not-exist-e2e';
  readonly root: Locator;
  readonly heading: Locator;
  readonly backHome: Locator;

  constructor(page: Page) {
    super(page);
    this.root = page.getByTestId('not-found');
    this.heading = this.root.getByRole('heading', { level: 1 });
    this.backHome = this.root.getByRole('link', { name: 'Back to Home' });
  }

  async expectLoaded(): Promise<void> {
    await super.expectLoaded();
    await expect(this.root).toBeVisible();
    await expect(this.heading).toHaveText('404');
  }
}
