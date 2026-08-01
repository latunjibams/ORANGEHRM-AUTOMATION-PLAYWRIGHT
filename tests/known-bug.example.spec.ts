import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';


test('known bug: intermittent logout timeout on shared demo @known-bug', async ({ page }) => {
  test.fixme(true, 'Issue #42: intermittent 5s timeout on logout in shared demo environment');

  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('Admin', 'admin123');

  await page.locator('.oxd-userdropdown-tab').click();
  await page.locator('a:has-text("Logout")').click();
  await page.waitForURL(/auth\/login/, { timeout: 5000 });
});
