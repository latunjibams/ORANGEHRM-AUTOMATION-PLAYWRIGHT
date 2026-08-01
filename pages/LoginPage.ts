import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly dashboardHeader: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.locator('input[name="username"]');
    this.passwordInput = page.locator('input[name="password"]');
    this.loginButton = page.locator('button[type="submit"]');
    this.errorMessage = page.locator('.oxd-alert-content-text');
    this.dashboardHeader = page.locator('h6:has-text("Dashboard")');
  }

  async goto(): Promise<void> {
    await super.goto('/web/index.php/auth/login');
    await this.waitForLocator(this.usernameInput);
  }

  async login(username: string, password: string): Promise<void> {
    await this.fillAfterClear(this.usernameInput, username);
    await this.fillAfterClear(this.passwordInput, password);
    await this.clickWithRetry(this.loginButton);
  }

  async assertLoginSuccess(): Promise<void> {
    await this.waitForLocator(this.dashboardHeader);
    await expect(this.dashboardHeader).toBeVisible();
  }

  async assertLoginFailure(expectedText: string = 'Invalid credentials'): Promise<void> {
    await this.waitForLocator(this.errorMessage);
    await expect(this.errorMessage).toContainText(expectedText);
  }
}
