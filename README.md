# JollyAnime e2e

End-to-end tests for [jollyanime.com](https://www.jollyanime.com), written with [Playwright](https://playwright.dev) and TypeScript.

## Setup

```bash
npm ci
npx playwright install --with-deps chromium
```

## Running tests

```bash
npm test              # all tests, desktop + mobile Chrome
npm run test:smoke    # only tests tagged @smoke
npm run test:headed   # watch the browser
npm run test:ui       # Playwright UI mode
npm run report        # open the last HTML report
```

Point the suite at another environment (e.g. a staging or preview store) with `BASE_URL`:

```bash
BASE_URL=https://staging.example.com npm test
```

## Layout

```
playwright.config.ts   projects (Desktop Chrome, Pixel 7), base URL, retries, traces
tests/smoke.spec.ts    homepage smoke: loads, title, header/logo/nav, no JS errors
.github/workflows/     CI: runs on push, PRs, nightly, and manually
```

## Roadmap

1. Smoke: homepage (done)
2. Navigation: main menu links, collections, footer links
3. Search: query returns results, empty state
4. Product page: images, price, variant selection, add to cart
5. Cart: update quantity, remove item, proceed to checkout (stop before payment)
6. Visual regression snapshots for key pages
