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
    const firstResult = searchPage.resultCards.first();
    const title = (await firstResult.getByRole('link').nth(1).innerText()).trim();
    await firstResult.getByRole('link').nth(1).click();

    await expect(page).toHaveURL(/\/products\//);
    await expect(productPage.title).toHaveText(title);
  });

  test('shows an empty state for a term with no matches', async ({ searchPage }) => {
    await searchPage.goto('/search?q=zzqxwv-no-such-product');
    await expect(searchPage.noResults).toBeVisible();
    expect(await searchPage.resultCount()).toBe(0);
  });
});
