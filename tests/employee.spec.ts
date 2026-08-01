import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { PIMPage } from '../pages/PIMPage';

function generateUniqueEmployee() {
  const ts = Date.now();
  return {
    firstName: `AutoF${ts}`,
    lastName: `AutoL${ts}`,
    employeeId: `E${ts.toString().slice(-5)}`,
  };
}

test.describe('Employee Create & Search Flow', () => {
  test('Add a new employee and verify via search with unique data', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const pimPage = new PIMPage(page);
    const employee = generateUniqueEmployee();

    // Login
    await loginPage.goto();
    await loginPage.login('Admin', 'admin123');
    await dashboardPage.assertLoaded();

    // Navigate to PIM > Add Employee
    await dashboardPage.navigateToPIM();
    await pimPage.gotoAddEmployee();

    // Fill unique employee data
    await pimPage.fillEmployeeDetails(employee.firstName, employee.lastName, employee.employeeId);
    await pimPage.saveEmployee();
    await pimPage.expectToastContains('Successfully Saved');

    // Navigate back to Employee List and verify via search
    await dashboardPage.navigateToPIM();
    await pimPage.searchEmployeeByName(employee.firstName);
    await pimPage.assertEmployeeInSearchResults(employee.firstName, employee.lastName);
  });
});
