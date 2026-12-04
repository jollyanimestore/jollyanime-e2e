import { test, expect } from '../src/fixtures';

test.describe('Collection & product page @critical', () => {
  test('all-products collection lists products', async ({ collectionPage }) => {
    const response = await collectionPage.goto();
    expect(response?.status()).toBeLessThan(400);
    await collectionPage.expectLoaded();
    expect(await collectionPage.productCards.count()).toBeGreaterThan(0);
  });

  test('product card opens its product page', async ({ page, collectionPage, productPage }) => {
    await collectionPage.goto();
    const card = collectionPage.productCards.first();
    const link = collectionPage.cardTitleLink(card);
    const title = (await link.innerText()).trim();
    await link.click();

    await expect(page).toHaveURL(/\/products\//);
    await expect(productPage.title).toHaveText(title);
  });

  test('product page shows title, price, images and an enabled Add to Cart @mobile', async ({ productPage, testProduct }) => {
    const response = await productPage.open(testProduct.handle);
    expect(response?.status()).toBe(200);
    await productPage.expectLoaded();
    await expect(productPage.title).toHaveText(testProduct.title);
    await expect(productPage.price).toHaveText(/\d/);
    await expect(productPage.gallery.getByRole('img').first()).toBeVisible();
    await expect(productPage.addToCart).toBeEnabled();
  });

  test('quantity stepper changes the quantity', async ({ productPage, testProduct }) => {
    await productPage.open(testProduct.handle);
    await expect(productPage.quantityInput).toHaveValue('1');
    await productPage.quantityIncrease.click();
    await expect(productPage.quantityInput).toHaveValue('2');
    await productPage.quantityDecrease.click();
    await expect(productPage.quantityInput).toHaveValue('1');
  });
});
