import type { APIRequestContext, APIResponse } from '@playwright/test';

/**
 * GET with backoff on HTTP 429. Shopify rate-limits bursts of requests from CI
 * runners; a 429 means "slow down", not that the page is broken.
 */
export async function getWithBackoff(request: APIRequestContext, url: string, attempts = 5): Promise<APIResponse> {
  let response = await request.get(url);
  for (let i = 1; i < attempts && response.status() === 429; i++) {
    const retryAfter = Number(response.headers()['retry-after']);
    const waitMs = (Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 0) || 2000 * 2 ** i;
    await new Promise((r) => setTimeout(r, Math.min(waitMs, 20_000)));
    response = await request.get(url);
  }
  return response;
}
