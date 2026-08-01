import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  readonly dashboardHeader: Locator;
  readonly pimMenu: Locator;
  readonly adminMenu: Locator;
  readonly userDropdown: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    super(page);
    this.dashboardHeader = page.locator('h6:has-text("Dashboard")');
    this.pimMenu = page.locator('a[href*="/pim/viewPimModule"]');
    this.adminMenu = page.locator('a[href*="/admin/viewAdminModule"]');
    this.userDropdown = page.locator('.oxd-userdropdown-tab');
    this.logoutLink = page.locator('a:has-text("Logout")');
  }

  async assertLoaded(): Promise<void> {
    await expect(this.dashboardHeader).toBeVisible({ timeout: 15000 });
  }

  async navigateToPIM(): Promise<void> {
    await this.dismissBlockingOverlays();
    await this.clickWithRetry(this.pimMenu);
    await this.page.locator('h6:has-text("PIM")').waitFor({ state: 'visible', timeout: 15000 });
  }

  async navigateToAdmin(): Promise<void> {
    await this.dismissBlockingOverlays();
    await this.clickWithRetry(this.adminMenu);
    await this.page.locator('h6:has-text("Admin")').waitFor({ state: 'visible', timeout: 15000 });
  }

  async logout(): Promise<void> {
    await this.clickWithRetry(this.userDropdown);
    await this.clickWithRetry(this.logoutLink);
    await this.page.waitForURL(new RegExp('auth/login'), { timeout: 15000 });
  }
}
