import type { Locator, Page } from '@playwright/test';

/**
 * Locator strategy, in order of preference:
 *   1. data-testid hooks added to the theme for testing (stable, copy-independent)
 *   2. accessible role + name (what users and screen readers see)
 *
 * `byTestId` returns the test-id locator OR the accessible fallback, so the suite works
 * both before and after the theme's test ids are deployed. Both must point at the same
 * element, otherwise Playwright's strict mode will flag it.
 */
export function byTestId(root: Page | Locator, testId: string, fallback: Locator): Locator {
  return root.getByTestId(testId).or(fallback);
}
