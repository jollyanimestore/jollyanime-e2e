import { test, expect } from '../src/fixtures';

test.describe('Search @critical', () => {
  test('search finds products and a result opens its product page', async ({ page, searchPage, productPage }) => {
    await searchPage.goto('/search?q=plush');
    await searchPage.search('plush');

    expect(await searchPage.resultCount()).toBeGreaterThan(0);
    const titleLink = searchPage.cardTitle(searchPage.resultCards.first());
    const title = (await titleLink.innerText()).trim();
    await titleLink.click();

    await expect(page).toHaveURL(/\/products\//);
    await expect(productPage.title).toHaveText(title);
  });
});
