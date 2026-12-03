import { expect, type Locator, type Page } from '@playwright/test';
import { ApiTab } from '../components/ApiTab';
import { env, requireValue } from '../config/env';
import { BasePage } from './BasePage';

/**
 * Configuration > Tech Control > Tech User Config Options (TECH_CONFIG_PATH, /Configuration/TechUserOptions on QA).
 * Tech Users see the page; other users get "This option is not valid for current user." (observed 2026-12-03).
 */
export class TechUserConfigPage extends BasePage {
  /** The page heading "Tech User Config Options". */
  readonly heading: Locator;
  /** The message a user without tech rights gets on this page. */
  readonly notValidForUser: Locator;
  /** The API tab of this screen. */
  readonly apiTab: ApiTab;

  /**
   * Creates the page object.
   * @param page - The Playwright page to use.
   */
  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Tech User Config Options', level: 3 });
    this.notValidForUser = page.getByRole('heading', { name: 'This option is not valid for current user.' });
    this.apiTab = new ApiTab(page);
  }

  /**
   * Opens the page by URL (no check of who may see it).
   * @throws Error when TECH_CONFIG_PATH is not set in .env.
   */
  async open(): Promise<void> {
    await this.goto(requireValue('TECH_CONFIG_PATH', env.paths.techUserConfig));
  }

  /** Opens the page and waits until the Tech User Config Options heading shows. */
  async openAsTechUser(): Promise<void> {
    await this.open();
    await expect(this.heading).toBeVisible();
  }

  /**
   * Opens the page and its API tab.
   * @returns The API tab component.
   */
  async openApiTab(): Promise<ApiTab> {
    await this.openAsTechUser();
    await this.apiTab.open();
    return this.apiTab;
  }

  /**
   * Reloads the page and opens the API tab again (the partner list is fetched again).
   * @returns The API tab component.
   */
  async reloadApiTab(): Promise<ApiTab> {
    await this.reload();
    await this.apiTab.open();
    return this.apiTab;
  }
}
