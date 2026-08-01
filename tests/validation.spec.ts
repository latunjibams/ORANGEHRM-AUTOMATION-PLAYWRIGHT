import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { PIMPage } from '../pages/PIMPage';

test.describe('Negative Validation Flows', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('Admin', 'admin123');
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.assertLoaded();
  });

  test('Add employee without required fields should show validation errors', async ({ page }) => {
    const dashboardPage = new DashboardPage(page);
    const pimPage = new PIMPage(page);

    await dashboardPage.navigateToPIM();
    await pimPage.gotoAddEmployee();

    // Click save without filling required fields
    await pimPage.saveEmployee();
    await pimPage.assertRequiredErrorsVisible();
  });

  test('Login with blank fields should show inline required errors', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    // Must log out first — authenticated users are redirected away from login page
    await dashboardPage.logout();
    await loginPage.goto();

    await loginPage.login('', '');
    const errors = page.locator('.oxd-input-field-error-message');
    await expect(errors).toHaveCount(2, { timeout: 10000 });
  });
});
