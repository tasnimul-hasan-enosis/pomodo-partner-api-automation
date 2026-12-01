import type { Page } from '@playwright/test';
import { ApiInfoFieldset } from '../components/ApiInfoFieldset';
import { env, requireValue } from '../config/env';
import { BasePage } from './BasePage';

/** Company Details screen (Non-Tech User). */
export class CompanyDetailsPage extends BasePage {
  /** The API Info fieldset of the Web Info tab. */
  readonly apiInfo: ApiInfoFieldset;

  /**
   * Creates the page object.
   * @param page - The Playwright page to use.
   */
  constructor(page: Page) {
    super(page);
    this.apiInfo = new ApiInfoFieldset(page);
  }

  /**
   * Opens Company Details.
   * @throws Error when COMPANY_DETAILS_PATH is not set in .env.
   */
  async open(): Promise<void> {
    await this.goto(requireValue('COMPANY_DETAILS_PATH', env.paths.companyDetails));
  }

  /**
   * Opens Company Details and its Web Info tab. TODO(MCP): confirm the tab locator.
   * @returns The API Info fieldset component.
   */
  async openWebInfo(): Promise<ApiInfoFieldset> {
    await this.open();
    await this.page.getByRole('tab', { name: /web info/i }).click();
    return this.apiInfo;
  }
}
