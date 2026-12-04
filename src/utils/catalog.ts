import type { Page } from '@playwright/test';
import { challengeHeading } from './bot-protection';

export interface TestProduct {
  handle: string;
  title: string;
  url: string;
}

/**
 * Finds an in-stock, single-variant product to drive cart tests: the first product card on
 * the all-products page that has a direct Add to Cart button (the theme only renders it for
 * available, single-variant products). Set TEST_PRODUCT_HANDLE to pin a product.
 */
export async function findPurchasableProduct(page: Page): Promise<TestProduct> {
  const pinned = process.env.TEST_PRODUCT_HANDLE;
  const path = pinned ? `/products/${pinned}` : '/collections/all?sort_by=best-selling';
  await page.goto(path, { waitUntil: 'domcontentloaded' });
  await challengeHeading(page).waitFor({ state: 'hidden', timeout: 30_000 });

  if (pinned) {
    const title = (await page.getByTestId('product-title').innerText()).trim();
    if (!(await page.getByTestId('product-add-to-cart').count())) {
      throw new Error(`TEST_PRODUCT_HANDLE "${pinned}" has no Add to Cart button`);
    }
    return { handle: pinned, title, url: path };
  }

  const card = page
    .getByTestId('product-card')
    .filter({ has: page.getByTestId('product-card-add-to-cart') })
    .first();
  const link = card.getByTestId('product-card-title');
  const href = await link.getAttribute('href', { timeout: 15_000 });
  const handle = href?.match(/\/products\/([^/?#]+)/)?.[1];
  if (!handle) throw new Error('No product with a direct Add to Cart button on /collections/all');
  return { handle, title: (await link.innerText()).trim(), url: `/products/${handle}` };
}
