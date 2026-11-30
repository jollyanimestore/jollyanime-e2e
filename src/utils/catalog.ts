import type { Page } from '@playwright/test';

export interface TestProduct {
  handle: string;
  title: string;
  url: string;
  /** Price in the store currency's minor unit (cents). */
  price: number;
}

/**
 * Finds an in-stock, single-variant product to drive cart tests.
 * The catalog changes often, so instead of hard-coding a product the suite asks the
 * storefront for one. Set TEST_PRODUCT_HANDLE to pin a specific product.
 *
 * The lookup runs inside a real browser page: Shopify's bot protection rejects
 * plain HTTP clients (including Playwright's APIRequestContext) from CI runners.
 */
export async function findPurchasableProduct(page: Page): Promise<TestProduct> {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const pinned = process.env.TEST_PRODUCT_HANDLE ?? null;
  const found = await page.evaluate(async (pinned) => {
    const handles: string[] = pinned
      ? [pinned]
      : (await (await fetch('/products.json?limit=50')).json()).products.map((p: { handle: string }) => p.handle);
    for (const handle of handles) {
      const res = await fetch(`/products/${handle}.js`);
      if (!res.ok) continue;
      const p = await res.json();
      if (p.available && p.price > 0 && p.variants.length === 1) {
        return { handle, title: p.title as string, price: p.price as number };
      }
    }
    return null;
  }, pinned);
  if (!found) {
    throw new Error(
      pinned
        ? `TEST_PRODUCT_HANDLE "${pinned}" is not an in-stock, single-variant product`
        : 'No in-stock, single-variant product found in the first 50 products',
    );
  }
  return { ...found, url: `/products/${found.handle}` };
}
