import { chromium, type FullConfig } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { findPurchasableProduct } from './utils/catalog';

export const TEST_PRODUCT_FILE = '.cache/test-product.json';

/** Picks the cart test product once per run and shares it with every worker and project. */
export default async function globalSetup(config: FullConfig): Promise<void> {
  const baseURL = config.projects[0].use.baseURL;
  const browser = await chromium.launch({ channel: 'chromium' });
  try {
    const page = await browser.newPage({ baseURL });
    let lastError: unknown;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const product = await findPurchasableProduct(page);
        mkdirSync(dirname(TEST_PRODUCT_FILE), { recursive: true });
        writeFileSync(TEST_PRODUCT_FILE, JSON.stringify(product, null, 2));
        console.log(`Test product: ${product.title} (${product.url})`);
        return;
      } catch (error) {
        lastError = error;
        await page.waitForTimeout(5_000 * attempt);
      }
    }
    throw lastError;
  } finally {
    await browser.close();
  }
}
