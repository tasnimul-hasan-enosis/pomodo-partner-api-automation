import type { Page } from '@playwright/test';

/** Base class of all page objects: holds the Playwright page and the shared navigation helpers. */
export abstract class BasePage {
  /**
   * Creates the page object.
   * @param page - The Playwright page this object controls.
   */
  constructor(protected readonly page: Page) {}

  /**
   * Opens a path of the application and waits until the document is loaded.
   * @param path - Path or URL to open (relative paths use the configured base URL).
   */
  async goto(path: string): Promise<void> {
    await this.page.goto(path);
    await this.page.waitForLoadState('domcontentloaded');
  }

  /** Reloads the current page and waits until the document is loaded. */
  async reload(): Promise<void> {
    await this.page.reload();
    await this.page.waitForLoadState('domcontentloaded');
  }
}
