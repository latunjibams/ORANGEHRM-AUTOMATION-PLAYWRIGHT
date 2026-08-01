import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class PIMPage extends BasePage {
  readonly addEmployeeButton: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly employeeIdInput: Locator;
  readonly saveButton: Locator;
  readonly searchEmployeeNameInput: Locator;
  readonly searchButton: Locator;
  readonly employeeTableRows: Locator;
  readonly requiredErrorMessages: Locator;
  readonly employeeListHeader: Locator;
  readonly deleteConfirmButton: Locator;
  readonly deleteSelectedButton: Locator;
  readonly yesDeleteButton: Locator;

  constructor(page: Page) {
    super(page);
    this.addEmployeeButton = page.locator('button:has-text("Add")');
    this.firstNameInput = page.locator('input[name="firstName"]');
    this.lastNameInput = page.locator('input[name="lastName"]');
    this.employeeIdInput = page.locator('.oxd-input-group:has(.oxd-label:has-text("Employee Id")) input');
    this.saveButton = page.locator('button[type="submit"]');
    this.searchEmployeeNameInput = page.locator('input[placeholder="Type for hints..."]').first();
    this.searchButton = page.locator('button[type="submit"]');
    this.employeeTableRows = page.locator('.oxd-table-body .oxd-table-card');
    this.requiredErrorMessages = page.locator('.oxd-input-field-error-message');
    this.employeeListHeader = page.locator('h6:has-text("Employee List")');
    this.deleteConfirmButton = page.locator('button:has-text(" Yes, Delete ")');
    this.deleteSelectedButton = page.locator('button:has-text("Delete Selected")');
    this.yesDeleteButton = page.locator('.oxd-button--label-danger:has-text("Yes, Delete")');
  }

  async gotoAddEmployee(): Promise<void> {
    await this.waitForLocator(this.addEmployeeButton);
    await this.dismissBlockingOverlays();
    await this.clickWithRetry(this.addEmployeeButton);
    await this.waitForLocator(this.firstNameInput);
  }

  async fillEmployeeDetails(firstName: string, lastName: string, employeeId?: string): Promise<void> {
    await this.fillAfterClear(this.firstNameInput, firstName);
    await this.fillAfterClear(this.lastNameInput, lastName);
    if (employeeId) {
      await this.employeeIdInput.fill('');
      await this.employeeIdInput.fill(employeeId);
    }
  }

  async saveEmployee(): Promise<void> {
    await this.dismissBlockingOverlays();
    await this.clickWithRetry(this.saveButton);
  }

  async searchEmployeeByName(name: string): Promise<void> {
    await this.page.waitForSelector('.oxd-input-group:has-text("Employee Name")', { timeout: 15000 });
    await this.dismissBlockingOverlays();
    const hintInput = this.page.locator('.oxd-autocomplete-text-input input').first();
    await hintInput.fill(name);
    await this.page.waitForTimeout(600);
    const option = this.page.locator('.oxd-autocomplete-option').first();
    if (await option.isVisible().catch(() => false)) {
      await option.click();
    }
    await this.clickWithRetry(this.searchButton);
    await this.dismissBlockingOverlays();
  }

  async assertEmployeeInSearchResults(firstName: string, lastName: string): Promise<void> {
    const fullName = `${firstName} ${lastName}`;
    const row = this.employeeTableRows.filter({ hasText: fullName }).first();
    await expect(row).toBeVisible({ timeout: 15000 });
  }

  async assertRequiredErrorsVisible(): Promise<void> {
    await expect(this.requiredErrorMessages.first()).toBeVisible({ timeout: 10000 });
    const count = await this.requiredErrorMessages.count();
    expect(count).toBeGreaterThanOrEqual(1);
  }

  async selectEmployeeCheckboxByName(firstName: string, lastName: string): Promise<void> {
    const fullName = `${firstName} ${lastName}`;
    const row = this.employeeTableRows.filter({ hasText: fullName }).first();
    const checkbox = row.locator('.oxd-checkbox-wrapper').first();
    await checkbox.click();
  }

  async deleteSelectedEmployee(): Promise<void> {
    await this.clickWithRetry(this.deleteSelectedButton);
    await this.clickWithRetry(this.yesDeleteButton);
    await this.yesDeleteButton.waitFor({ state: 'detached', timeout: 15000 });
  }

  async assertNoResults(): Promise<void> {
    const noRecords = this.page.locator('span:has-text("No Records Found")');
    await expect(noRecords).toBeVisible({ timeout: 15000 });
  }
}
