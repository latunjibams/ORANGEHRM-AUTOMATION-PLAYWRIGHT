import { Page, Locator, expect } from '@playwright/test';

export abstract class BasePage {
  protected page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto(path: string): Promise<void> {
    await this.page.goto(path);
  }

  async waitForLocator(locator: Locator, state: 'attached' | 'detached' | 'visible' | 'hidden' = 'visible'): Promise<void> {
    await locator.waitFor({ state });
  }

  async clickWithRetry(locator: Locator, retries = 3): Promise<void> {
    for (let i = 0; i < retries; i++) {
      try {
        await locator.click({ timeout: 5000 });
        return;
      } catch (e) {
        if (i === retries - 1) throw e;
        await this.page.waitForTimeout(500);
      }
    }
  }

  async fillAfterClear(locator: Locator, value: string): Promise<void> {
    await locator.fill(value);
  }

  async expectToastContains(text: string): Promise<void> {
    const toast = this.page.locator('.oxd-toast-container');
    await expect(toast).toContainText(text, { timeout: 15000 });
  }

  async dismissBlockingOverlays(): Promise<void> {
    const loader = this.page.locator('.oxd-loading-spinner');
    try {
      await loader.waitFor({ state: 'visible', timeout: 3000 });
      await loader.waitFor({ state: 'hidden', timeout: 20000 });
    } catch {
      // spinner never appeared — nothing to wait for
    }
  }
}
