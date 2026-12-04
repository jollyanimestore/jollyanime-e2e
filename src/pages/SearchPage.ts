import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { byTestId } from '../utils/locators';

export class SearchPage extends BasePage {
  readonly path = '/search';
  readonly input: Locator;
  readonly submit: Locator;
  readonly resultsCount: Locator;
  readonly results: Locator;
  readonly resultCards: Locator;
  readonly noResults: Locator;

  constructor(page: Page) {
    super(page);
    this.input = byTestId(page, 'search-input', page.getByRole('searchbox', { name: 'Search products' }));
    this.submit = byTestId(page, 'search-submit', page.getByRole('button', { name: 'Search', exact: true }));
    this.resultsCount = byTestId(page, 'search-results-count', page.getByText(/^\d+ results?$/));
    this.results = byTestId(page, 'search-results', page.getByRole('main').getByRole('list').first());
    this.resultCards = this.results.getByTestId('product-card').or(this.results.getByRole('listitem'));
    this.noResults = byTestId(page, 'search-no-results', page.getByText('No results found.'));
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
