import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { PIMPage } from '../pages/PIMPage';

function generateUniqueEmployee() {
  const ts = Date.now();
  return {
    firstName: `RiskF${ts}`,
    lastName: `RiskL${ts}`,
    employeeId: `R${ts.toString().slice(-5)}`,
  };
}

test.describe('High-Risk Flow: Delete Employee', () => {
  test('Add employee, verify it exists, then delete and confirm removal', async ({ page }) => {
    test.setTimeout(60000);
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const pimPage = new PIMPage(page);
    const employee = generateUniqueEmployee();

    // Step 1: Login
    await loginPage.goto();
    await loginPage.login('Admin', 'admin123');
    await dashboardPage.assertLoaded();

    // Step 2: Create employee 
    await dashboardPage.navigateToPIM();
    await pimPage.gotoAddEmployee();
    await pimPage.fillEmployeeDetails(employee.firstName, employee.lastName, employee.employeeId);
    await pimPage.saveEmployee();
    await pimPage.expectToastContains('Successfully Saved');

    // Step 3: Verify existence before deletion
    await dashboardPage.navigateToPIM();
    await pimPage.searchEmployeeByName(employee.firstName);
    await pimPage.assertEmployeeInSearchResults(employee.firstName, employee.lastName);

    // Step 4: Delete the employee
    await pimPage.selectEmployeeCheckboxByName(employee.firstName, employee.lastName);
    await pimPage.deleteSelectedEmployee();
    await pimPage.expectToastContains('Successfully Deleted');

    // Step 5: Confirm deletion via search
    let deleted = false;
    const maxAttempts = 3;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      await dashboardPage.navigateToPIM();
      await pimPage.searchEmployeeByName(employee.firstName);
      const rows = pimPage.employeeTableRows;
      const count = await rows.count();
      const hasMatch = await rows.filter({ hasText: `${employee.firstName} ${employee.lastName}` }).first().isVisible().catch(() => false);
      if (!hasMatch || count === 0) {
        deleted = true;
        break;
      }
      if (attempt < maxAttempts) {
        await page.waitForTimeout(1000);
      }
    }
    expect(deleted).toBe(true);
  });
});
