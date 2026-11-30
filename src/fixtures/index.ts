import { test as base, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { SearchPage } from '../pages/SearchPage';
import { CollectionPage } from '../pages/CollectionPage';
import { ProductPage } from '../pages/ProductPage';
import { CartPage } from '../pages/CartPage';
import { QuotePage } from '../pages/QuotePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { findPurchasableProduct, type TestProduct } from '../utils/catalog';

type PageFixtures = {
  homePage: HomePage;
  searchPage: SearchPage;
  collectionPage: CollectionPage;
  productPage: ProductPage;
  cartPage: CartPage;
  quotePage: QuotePage;
  notFoundPage: NotFoundPage;
};

type WorkerFixtures = {
  /** An in-stock product picked once per worker, shared by the cart tests. */
  testProduct: TestProduct;
};

export const test = base.extend<PageFixtures, WorkerFixtures>({
  homePage: async ({ page }, use) => use(new HomePage(page)),
  searchPage: async ({ page }, use) => use(new SearchPage(page)),
  collectionPage: async ({ page }, use) => use(new CollectionPage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  quotePage: async ({ page }, use) => use(new QuotePage(page)),
  notFoundPage: async ({ page }, use) => use(new NotFoundPage(page)),

  testProduct: [
    async ({ browser }, use, workerInfo) => {
      const context = await browser.newContext({ baseURL: workerInfo.project.use.baseURL });
      const product = await findPurchasableProduct(await context.newPage());
      await context.close();
      await use(product);
    },
    { scope: 'worker' },
  ],
});

export { expect };
