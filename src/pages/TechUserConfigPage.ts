import type { Page } from '@playwright/test';
import { ApiTab } from '../components/ApiTab';
import { env, requireValue } from '../config/env';
import { BasePage } from './BasePage';

/** Tech User Config screen (Tech User only). */
export class TechUserConfigPage extends BasePage {
  /** The API tab of this screen. */
  readonly apiTab: ApiTab;

  /**
   * Creates the page object.
   * @param page - The Playwright page to use.
   */
  constructor(page: Page) {
    super(page);
    this.apiTab = new ApiTab(page);
  }

  /**
   * Opens Tech User Config.
   * @throws Error when TECH_CONFIG_PATH is not set in .env.
   */
  async open(): Promise<void> {
    await this.goto(requireValue('TECH_CONFIG_PATH', env.paths.techUserConfig));
  }

  /**
   * Opens Tech User Config and its API tab.
   * @returns The API tab component.
   */
  async openApiTab(): Promise<ApiTab> {
    await this.open();
    await this.apiTab.open();
    return this.apiTab;
  }
}
