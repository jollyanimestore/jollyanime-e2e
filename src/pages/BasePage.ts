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
    return response;
  }

  async expectLoaded(): Promise<void> {
    await expect(this.header.root).toBeVisible();
  }
}
