import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Configuration > Company Control > Accounting at /Configuration/Accounting (observed on QA on 2026-12-04 with scripted
 * Chromium). Holds the location's cost setting "Calculate COGS Using:" (Last Cost or Weighted Average Cost), which
 * decides the `cost` the inventory API returns (requirements: data mapping, cost; Q-10). Read only: nothing is saved.
 */
export class AccountingPage extends BasePage {
  /** The "Calculate COGS Using:" select. */
  readonly cogsSelect: Locator;

  /**
   * Creates the page object.
   * @param page - The Playwright page (signed in as the Tech User of the location).
   */
  constructor(page: Page) {
    super(page);
    this.cogsSelect = page.locator('#account-cogs');
  }

  /** Opens the Accounting page and waits until the cost setting is loaded. */
  async open(): Promise<void> {
    await this.goto('/Configuration/Accounting');
    await expect(this.cogsSelect.locator('option:checked')).toHaveText(/Last Cost|Weighted Average Cost/, { timeout: 30_000 });
  }

  /**
   * Reads the cost setting.
   * @returns "Last Cost" or "Weighted Average Cost".
   */
  async cogsMethod(): Promise<string> {
    return (await this.cogsSelect.locator('option:checked').innerText()).trim();
  }
}
