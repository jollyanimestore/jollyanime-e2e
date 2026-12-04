# JollyAnime e2e

End-to-end tests for [jollyanime.com](https://www.jollyanime.com), written with [Playwright](https://playwright.dev) and TypeScript.

## Setup

```bash
npm ci
npx playwright install --with-deps chromium
```

## Running tests

```bash
npm test                       # full suite: desktop Chrome + mobile (Pixel 7) subset
npm run test:smoke             # only @smoke
npx playwright test --grep @critical
npm run test:headed            # watch the browser
npm run test:ui                # Playwright UI mode
npm run report                 # open the last HTML report
```

| Variable | Purpose |
|---|---|
| `BASE_URL` | Site under test (default `https://www.jollyanime.com`) |
| `TEST_PRODUCT_HANDLE` | Pin the product used for cart tests (default: first best-seller with a direct Add to Cart) |

## What's covered

| Spec | Critical flow |
|---|---|
| `home.spec.ts` | Homepage loads, no JS errors, quote starter form hands off to `/pages/quote` |
| `navigation.spec.ts` | Header (logo, cart, account, quote CTA), every main-menu link and dropdown, mobile drawer |
| `search.spec.ts` | Search returns results, result opens product, empty state |
| `catalog.spec.ts` | Collection grid, card → product page, product title/price/images/Add to Cart, quantity stepper |
| `cart.spec.ts` | Empty cart, add to cart + header count, increase/decrease/remove, checkout hand-off (stops before payment) |
| `pages.spec.ts` | Key landing pages load with 200, quote form ready, 404 page |
| `security.spec.ts` | No GitHub token exposed in page source |

Tags: `@smoke` (fast sanity), `@critical` (everything here), `@mobile` (also runs on the mobile project).

## Structure

```
src/
  pages/        Page objects: one class per page (HomePage, ProductPage, CartPage, ...)
  components/   Shared UI pieces (Header)
  fixtures/     test.extend(): injects page objects + the shared test product
  utils/        Locator helper, catalog lookup
  global-setup.ts  Picks the cart test product once per run
tests/          Specs. They talk to page objects, never to raw selectors.
```

### Locator strategy

Every element the tests touch is found by a **`data-testid`** that lives in the theme (`jollyanimestore/JollyAnime`), e.g. `product-add-to-cart`, `cart-line-remove`, `search-results`. They don't change when copy, styling or translations change, so redesigns don't break the suite. Page objects are the only place test IDs appear.

If you rename or remove a `data-testid` in the theme, update the matching page object in the same change. To add coverage for a new element, add a `data-testid` to the theme first.

## CI, reports and failure email

`.github/workflows/e2e.yml` runs on every push to `main`, on pull requests, daily at 06:00 Sri Lanka time, and on demand (Actions → e2e → Run workflow, optionally against another `base_url`).

Each run publishes:
- a **job summary** with pass/fail counts and failure messages
- the **HTML report** (screenshots, videos, traces) as the `playwright-report` artifact

When tests fail on a scheduled, manual or `main` run, it **emails the summary with the zipped HTML report attached**. Add these repository secrets (Settings → Secrets and variables → Actions):

| Secret | Example |
|---|---|
| `SMTP_SERVER` | `smtp.gmail.com` |
| `SMTP_PORT` | `465` |
| `SMTP_USERNAME` | the sending mailbox |
| `SMTP_PASSWORD` | an app password (Gmail: Google Account → Security → App passwords) |
| `MAIL_TO` | where reports go (comma-separated for several) |

Without them the email step is skipped and everything else still runs.

### Shopify bot protection

Shopify (via Cloudflare) sometimes challenges CI traffic with a "Your connection needs to be verified" page. The suite keeps traffic low (2 workers, one product lookup per run, a smaller mobile subset), waits for the challenge to clear on its own, and if it doesn't, reports `Blocked by Shopify bot protection` so you can tell it apart from a real site bug.
