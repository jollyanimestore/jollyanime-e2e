import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class QuotePage extends BasePage {
  readonly path = '/pages/quote';
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly projectType: Locator;
  readonly submit: Locator;

  constructor(page: Page) {
    super(page);
    this.nameInput = page.locator('#q-name');
    this.emailInput = page.locator('#q-email');
    this.projectType = page.locator('#q-type');
    this.submit = page.locator('form').locator('button[type="submit"].qf-submit-btn');
  }

  async expectLoaded(): Promise<void> {
    await super.expectLoaded();
    await expect(this.nameInput).toBeVisible();
    await expect(this.emailInput).toBeVisible();
    await expect(this.submit).toBeVisible();
  }
}
