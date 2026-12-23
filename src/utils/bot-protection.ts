import type { Page } from '@playwright/test';

/**
 * Shopify (via Cloudflare) sometimes answers CI traffic with a "Your connection needs to be
 * verified" interstitial. In a real browser it usually clears itself after a few seconds.
 */
export const challengeHeading = (page: Page) =>
  page.getByRole('heading', { name: /connection needs to be verified/i });

/**
 * Registers a handler that, whenever the challenge page shows up before an action or
 * assertion, waits for it to clear. If it doesn't clear, the test fails with a message that
 * says so plainly instead of a confusing locator error.
 */
export async function handleBotChallenge(page: Page): Promise<void> {
  await page.addLocatorHandler(
    challengeHeading(page),
    async () => {
      try {
        await challengeHeading(page).waitFor({ state: 'hidden', timeout: 30_000 });
      } catch {
        throw new Error(`Blocked by Shopify bot protection on ${page.url()} (not a site bug)`);
      }
    },
    { noWaitAfter: true },
  );
}
