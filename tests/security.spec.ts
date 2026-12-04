import { test, expect } from '../src/fixtures';

test.describe('Client-side secrets @critical', () => {
  test.skip(({ isMobile }) => isMobile, 'Same page source on every device');

  // header.liquid renders window.JollyUserConfig into every page. The GitHub uploads
  // token must stay blank until uploads move behind a server-side proxy
  // (see docs/secure-uploads-plan.md in the theme repo).
  test('no GitHub token is exposed in page source', async ({ homePage, page }) => {
    await homePage.goto();
    const config = await page.evaluate(
      () => (window as unknown as { JollyUserConfig?: Record<string, string> }).JollyUserConfig ?? {},
    );
    expect(config.githubToken ?? '', 'JollyUserConfig.githubToken must be empty').toBe('');

    const html = await page.content();
    expect(html).not.toMatch(/\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}/);
  });
});
