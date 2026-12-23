import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** The quote form is the main lead source. The theme gives its fields stable element IDs. */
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
    this.submit = page.locator('button[type="submit"].qf-submit-btn');
  }

  async expectReady(): Promise<void> {
    await super.expectLoaded();
    for (const field of [this.nameInput, this.emailInput, this.projectType, this.submit]) {
      await expect(field).toBeVisible();
    }
    await expect(this.submit).toBeEnabled();
  }
}
