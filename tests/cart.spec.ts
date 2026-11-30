import { test, expect } from '../src/fixtures';

// Every test gets a fresh browser context, so each starts with an empty cart.
test.describe('Cart & checkout @critical', () => {
  test('empty cart shows the empty state', async ({ cartPage }) => {
    await cartPage.goto();
    await expect(cartPage.emptyState).toBeVisible();
    await expect(cartPage.lineItems).toHaveCount(0);
  });

  test('add to cart puts the product in the cart and updates the header count @mobile', async ({
    productPage,
    cartPage,
    testProduct,
  }) => {
    await productPage.open(testProduct.handle);
    await productPage.addToCartAndGoToCart();

    const line = cartPage.lineItem(testProduct.title);
    await expect(line).toHaveCount(1);
    await expect(cartPage.quantityOf(line)).toHaveText('1');
    await cartPage.header.expectCartCount(1);
  });

  test('quantity can be increased, decreased and the item removed', async ({ productPage, cartPage, testProduct }) => {
    await productPage.open(testProduct.handle);
    await productPage.addToCartAndGoToCart();
    const line = cartPage.lineItem(testProduct.title);

    await cartPage.increase(line).click();
    await expect(cartPage.quantityOf(line)).toHaveText('2');
    await cartPage.header.expectCartCount(2);

    await cartPage.decrease(line).click();
    await expect(cartPage.quantityOf(line)).toHaveText('1');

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
    await expect(cartPage.checkout).toBeVisible();

    await cartPage.checkout.click();
    await expect(page).toHaveURL(/\/checkouts?\//, { timeout: 30_000 });
  });
});
