import { test, expect } from '../src/fixtures';

// Every test gets a fresh browser context, so each starts with an empty cart.
test.describe('Buy flow @critical', () => {
  test('product page shows title, price, images and Add to Cart @mobile', async ({ productPage, testProduct }) => {
    const response = await productPage.open(testProduct.handle);
    expect(response?.status()).toBe(200);
    await productPage.expectLoaded();
    await expect(productPage.title).toHaveText(testProduct.title);
    await expect(productPage.price).toHaveText(/\d/);
    await expect(productPage.gallery.getByRole('img').first()).toBeVisible();
    await expect(productPage.addToCart).toBeEnabled();
  });

  test('add to cart, change quantity and remove @mobile', async ({ productPage, cartPage, testProduct }) => {
    await productPage.open(testProduct.handle);
    await productPage.addToCartAndGoToCart();
    const line = cartPage.lineItem(testProduct.title);
    await expect(line).toHaveCount(1);
    await expect(cartPage.quantityOf(line)).toHaveText('1');
    await cartPage.header.expectCartCount(1);

    await cartPage.increase(line).click();
    await expect(cartPage.quantityOf(line)).toHaveText('2');
    await cartPage.header.expectCartCount(2);

    await cartPage.remove(line).click();
    await expect(cartPage.emptyState).toBeVisible();
    await cartPage.header.expectCartCount(0);
  });

  test('checkout button reaches Shopify checkout (stops before payment)', async ({
    page,
    productPage,
    cartPage,
    testProduct,
  }) => {
    await productPage.open(testProduct.handle);
    await productPage.addToCartAndGoToCart();
    await cartPage.checkout.click();
    await expect(page).toHaveURL(/\/checkouts?\//, { timeout: 30_000 });
  });
});
