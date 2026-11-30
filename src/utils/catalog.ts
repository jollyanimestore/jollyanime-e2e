import type { APIRequestContext } from '@playwright/test';

export interface TestProduct {
  handle: string;
  title: string;
  url: string;
  /** Price in the store currency's minor unit (cents). */
  price: number;
}

interface ProductJs {
  handle: string;
  title: string;
  available: boolean;
  price: number;
  variants: { available: boolean }[];
}

/**
 * Finds an in-stock, single-variant product to drive cart tests.
 * The catalog changes often, so instead of hard-coding a product the suite asks the
 * storefront for one. Set TEST_PRODUCT_HANDLE to pin a specific product.
 */
export async function findPurchasableProduct(request: APIRequestContext): Promise<TestProduct> {
  const pinned = process.env.TEST_PRODUCT_HANDLE;
  const handles: string[] = pinned
    ? [pinned]
    : ((await (await request.get('/products.json?limit=100')).json()).products as { handle: string }[]).map(
        (p) => p.handle,
      );

  for (const handle of handles) {
    const res = await request.get(`/products/${handle}.js`);
    if (!res.ok()) continue;
    const product = (await res.json()) as ProductJs;
    if (product.available && product.price > 0 && product.variants.length === 1) {
      return { handle, title: product.title, url: `/products/${handle}`, price: product.price };
    }
  }
  throw new Error(
    pinned
      ? `TEST_PRODUCT_HANDLE "${pinned}" is not an in-stock, single-variant product`
      : 'No in-stock, single-variant product found in the first 100 products',
  );
}
