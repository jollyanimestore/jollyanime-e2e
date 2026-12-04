import { test, expect } from '../src/fixtures';

test.describe('Search @critical', () => {
  test('finds products for a popular term', async ({ page, searchPage }) => {
    await searchPage.goto('/search?q=plush');
    await searchPage.search('naruto');

    await expect(page).toHaveURL(/q=naruto/);
    await expect(searchPage.resultsCount).toBeVisible();
    expect(await searchPage.resultCount()).toBeGreaterThan(0);
    await expect(searchPage.resultCards.first()).toBeVisible();
  });

  test('opening a result shows the product page', async ({ page, searchPage, productPage }) => {
    await searchPage.goto('/search?q=naruto');
    const titleLink = searchPage.cardTitle(searchPage.resultCards.first());
    const title = (await titleLink.innerText()).trim();
    await titleLink.click();

    await expect(page).toHaveURL(/\/products\//);
    await expect(productPage.title).toHaveText(title);
  });

  test('shows an empty state for a term with no matches', async ({ searchPage }) => {
    await searchPage.goto('/search?q=zzqxwvjkqpt');
    await expect(searchPage.noResults).toBeVisible();
    expect(await searchPage.resultCount()).toBe(0);
  });
});
