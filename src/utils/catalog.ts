import type { Page } from '@playwright/test';

export interface TestProduct {
  handle: string;
  title: string;
  url: string;
}

/**
 * Finds an in-stock, single-variant product to drive cart tests.
 * The catalog changes often, so instead of hard-coding a product the suite picks the first
 * product card on the all-products page that has a direct "Add to Cart" button (the theme
 * only shows it for available, single-variant products). One page load, so it stays well
 * under Shopify's bot-protection thresholds. Set TEST_PRODUCT_HANDLE to pin a product.
 */
export async function findPurchasableProduct(page: Page): Promise<TestProduct> {
  const pinned = process.env.TEST_PRODUCT_HANDLE;
  if (pinned) {
    await page.goto(`/products/${pinned}`, { waitUntil: 'domcontentloaded' });
    const title = (await page.locator('#pp-atc-btn').count())
      ? (await page.getByRole('heading', { level: 1 }).innerText()).trim()
      : null;
    if (!title) throw new Error(`TEST_PRODUCT_HANDLE "${pinned}" has no Add to Cart button`);
    return { handle: pinned, title, url: `/products/${pinned}` };
  }

  await page.goto('/collections/all?sort_by=best-selling', { waitUntil: 'domcontentloaded' });
  if (await page.getByRole('heading', { name: /connection needs to be verified/i }).isVisible()) {
    throw new Error('Blocked by Shopify bot protection while picking a test product');
  }
  const card = page
    .getByTestId('product-card')
    .or(page.locator('#sh-grid article'))
    .filter({ has: page.getByRole('button', { name: 'Add to Cart', exact: true }) })
    .first();
  const link = card.getByTestId('product-card-title').or(card.locator('a.sh-card__title'));
  const href = await link.getAttribute('href', { timeout: 15_000 });
  const handle = href?.match(/\/products\/([^/?#]+)/)?.[1];
  if (!handle) throw new Error('No product with a direct Add to Cart button on /collections/all');
  return { handle, title: (await link.innerText()).trim(), url: `/products/${handle}` };
}
