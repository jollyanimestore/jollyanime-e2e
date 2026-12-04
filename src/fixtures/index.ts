import { test as base, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { SearchPage } from '../pages/SearchPage';
import { CollectionPage } from '../pages/CollectionPage';
import { ProductPage } from '../pages/ProductPage';
import { CartPage } from '../pages/CartPage';
import { QuotePage } from '../pages/QuotePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { readFileSync } from 'node:fs';
import type { TestProduct } from '../utils/catalog';
import { TEST_PRODUCT_FILE } from '../global-setup';
import { handleBotChallenge } from '../utils/bot-protection';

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
  /** An in-stock product picked once per run, shared by the cart and product tests. */
  testProduct: TestProduct;
};

export const test = base.extend<PageFixtures, WorkerFixtures>({
  page: async ({ page }, use) => {
    await handleBotChallenge(page);
    await use(page);
  },

  homePage: async ({ page }, use) => use(new HomePage(page)),
  searchPage: async ({ page }, use) => use(new SearchPage(page)),
  collectionPage: async ({ page }, use) => use(new CollectionPage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  quotePage: async ({ page }, use) => use(new QuotePage(page)),
  notFoundPage: async ({ page }, use) => use(new NotFoundPage(page)),

  testProduct: [
    async ({}, use) => {
      // Picked once per run in global-setup.ts.
      await use(JSON.parse(readFileSync(TEST_PRODUCT_FILE, 'utf8')) as TestProduct);
    },
    { scope: 'worker' },
  ],
});

export { expect };
