import { expect, type Page, type Response } from '@playwright/test';
import { Header } from '../components/Header';

export abstract class BasePage {
  readonly header: Header;
  abstract readonly path: string;

  constructor(readonly page: Page) {
    this.header = new Header(page);
  }

  async goto(path: string = this.path): Promise<Response | null> {
    const response = await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    await this.assertNotBotChallenged();
    return response;
  }

  /**
   * Shopify's bot protection sometimes answers CI traffic with a "verify your connection"
   * page. Fail with a clear message instead of a confusing locator timeout.
   */
  async assertNotBotChallenged(): Promise<void> {
    const challenged = await this.page
      .getByRole('heading', { name: /connection needs to be verified/i })
      .isVisible()
      .catch(() => false);
    if (challenged) {
      throw new Error(`Blocked by Shopify bot protection on ${this.page.url()} (not a site bug)`);
    }
  }

  async expectLoaded(): Promise<void> {
    await expect(this.header.root).toBeVisible();
  }
}
