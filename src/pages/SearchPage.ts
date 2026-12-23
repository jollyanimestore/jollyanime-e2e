import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class SearchPage extends BasePage {
  readonly path = '/search';
  readonly form: Locator;
  readonly input: Locator;
  readonly submit: Locator;
  readonly resultsCount: Locator;
  readonly results: Locator;
  readonly resultCards: Locator;
  readonly noResults: Locator;

  constructor(page: Page) {
    super(page);
    this.form = page.getByTestId('search-form');
    this.input = page.getByTestId('search-input');
    this.submit = page.getByTestId('search-submit');
    this.resultsCount = page.getByTestId('search-results-count');
    this.results = page.getByTestId('search-results');
    this.resultCards = this.results.getByTestId('product-card');
    this.noResults = page.getByTestId('search-no-results');
  }

  cardTitle(card: Locator): Locator {
    return card.getByTestId('product-card-title');
  }

  async search(term: string): Promise<void> {
    await this.input.fill(term);
    await this.submit.click();
    await this.page.waitForURL(/\/search\?/);
  }

  async resultCount(): Promise<number> {
    const text = await this.resultsCount.innerText();
    return Number(text.match(/\d+/)?.[0] ?? NaN);
  }

  async expectLoaded(): Promise<void> {
    await super.expectLoaded();
    await expect(this.input).toBeVisible();
  }
}
