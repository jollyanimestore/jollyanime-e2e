import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { byTestId } from '../utils/locators';

export class NotFoundPage extends BasePage {
  readonly path = '/this-page-does-not-exist-e2e';
  readonly root: Locator;
  readonly heading: Locator;
  readonly backHome: Locator;

  constructor(page: Page) {
    super(page);
    this.root = byTestId(page, 'not-found', page.getByRole('main'));
    this.heading = page.getByRole('heading', { name: '404', level: 1 });
    this.backHome = page.getByRole('main').getByRole('link', { name: 'Back to Home' });
  }

  async expectLoaded(): Promise<void> {
    await super.expectLoaded();
    await expect(this.heading).toBeVisible();
  }
}
