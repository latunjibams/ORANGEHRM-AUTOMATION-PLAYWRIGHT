import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { PIMPage } from '../pages/PIMPage';

interface SearchDataSet {
  firstName: string;
  lastName: string;
  employeeId: string;
  description: string;
}

const dataSets: SearchDataSet[] = [
  {
    description: 'Unique run-scoped employee A',
    firstName: `DataA${Date.now()}`,
    lastName: `LastA${Date.now()}`,
    employeeId: `DA${Date.now().toString().slice(-5)}`,
  },
  {
    description: 'Unique run-scoped employee B',
    firstName: `DataB${Date.now() + 1}`,
    lastName: `LastB${Date.now() + 1}`,
    employeeId: `DB${(Date.now() + 1).toString().slice(-5)}`,
  },
  {
    description: 'Unique run-scoped employee C',
    firstName: `DataC${Date.now() + 2}`,
    lastName: `LastC${Date.now() + 2}`,
    employeeId: `DC${(Date.now() + 2).toString().slice(-5)}`,
  },
];

test.describe('Data-Driven Employee Creation', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('Admin', 'admin123');
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.assertLoaded();
  });

  for (const data of dataSets) {
    test(`Create and search: ${data.description}`, async ({ page }) => {
      const dashboardPage = new DashboardPage(page);
      const pimPage = new PIMPage(page);

      await dashboardPage.navigateToPIM();
      await pimPage.gotoAddEmployee();
      await pimPage.fillEmployeeDetails(data.firstName, data.lastName, data.employeeId);
      await pimPage.saveEmployee();
      await pimPage.expectToastContains('Successfully Saved');

      await dashboardPage.navigateToPIM();
      await pimPage.searchEmployeeByName(data.firstName);
      await pimPage.assertEmployeeInSearchResults(data.firstName, data.lastName);
    });
  }
});
