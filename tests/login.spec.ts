import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';

const VALID_USER = 'Admin';
const VALID_PASS = 'admin123';

test.describe('Login Flows', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('Valid login should redirect to Dashboard', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.login(VALID_USER, VALID_PASS);
    await dashboardPage.assertLoaded();
    await expect(page).toHaveURL(/dashboard/);
  });

  test('Invalid login should show error message', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.login(VALID_USER, 'wrongpassword');
    await loginPage.assertLoginFailure('Invalid credentials');
    await expect(page).toHaveURL(/login/);
  });

  test('Empty credentials should show required validation', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.login('', '');
    const requiredErrors = page.locator('.oxd-input-field-error-message');
    await expect(requiredErrors).toHaveCount(2, { timeout: 10000 });
  });
});
