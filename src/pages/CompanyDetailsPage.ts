import { expect, type Locator, type Page } from '@playwright/test';
import { ApiInfoFieldset } from '../components/ApiInfoFieldset';
import { env, requireValue } from '../config/env';
import { BasePage } from './BasePage';

/**
 * Configuration > Company Control > Company Details (COMPANY_DETAILS_PATH, /Configuration/Details on QA).
 * Tabs observed on 2026-12-03: Contact Info, Data Usage, Web Info, Time Zone.
 */
export class CompanyDetailsPage extends BasePage {
  /** The Web Info tab. */
  readonly webInfoTab: Locator;
  /** The API Info fieldset of the Web Info tab. */
  readonly apiInfo: ApiInfoFieldset;

  /**
   * Creates the page object.
   * @param page - The Playwright page to use.
   */
  constructor(page: Page) {
    super(page);
    this.webInfoTab = page.getByRole('tab', { name: 'Web Info', exact: true });
    this.apiInfo = new ApiInfoFieldset(page);
  }

  /**
   * Opens Company Details.
   * @throws Error when COMPANY_DETAILS_PATH is not set in .env.
   */
  async open(): Promise<void> {
    await this.goto(requireValue('COMPANY_DETAILS_PATH', env.paths.companyDetails));
    await expect(this.webInfoTab).toBeVisible();
  }

  /**
   * Clicks the Web Info tab and waits until the API Info fieldset shows.
   * @returns The API Info fieldset component.
   */
  async selectWebInfo(): Promise<ApiInfoFieldset> {
    await this.webInfoTab.click();
    await expect(this.apiInfo.root).toBeVisible();
    return this.apiInfo;
  }

  /**
   * Opens Company Details and its Web Info tab.
   * @returns The API Info fieldset component.
   */
  async openWebInfo(): Promise<ApiInfoFieldset> {
    await this.open();
    return this.selectWebInfo();
  }
}
