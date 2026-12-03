import type { Locator, Page } from '@playwright/test';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DataTable } from '../components/DataTable';
import { Toast } from '../components/Toast';

/**
 * Base class of all page objects: the Playwright page plus what every Pomodo screen shares
 * (top navigation, signed-in user menu, toast messages, bootbox confirmations, tables, new tabs).
 */
export abstract class BasePage {
  /** The top navigation bar. */
  readonly navigation: Locator;
  /** The signed-in user menu ("User Image <user name> <retailer>"); visible only when signed in. */
  readonly userMenu: Locator;
  /** The Configuration item of the top navigation. */
  readonly configurationMenu: Locator;
  /** The Tech Control section of the Configuration side menu (shown to Tech Users only). */
  readonly techControlMenu: Locator;
  /** The success and error messages. */
  readonly toast: Toast;
  /** The OK/Cancel confirmation dialog. */
  readonly confirmDialog: ConfirmDialog;

  /**
   * Creates the page object.
   * @param page - The Playwright page this object controls.
   */
  constructor(readonly page: Page) {
    this.navigation = page.getByRole('navigation');
    this.userMenu = this.navigation.getByRole('link', { name: /^User Image/ });
    this.configurationMenu = this.navigation.getByRole('link', { name: 'Configuration', exact: true });
    this.techControlMenu = page.getByRole('button', { name: /Tech Control/ });
    this.toast = new Toast(page);
    this.confirmDialog = new ConfirmDialog(page);
  }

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

  /**
   * Wraps a table element so its cells can be read by column header.
   * @param root - The table element.
   * @returns The table helper.
   */
  table(root: Locator): DataTable {
    return new DataTable(root);
  }

  /**
   * Clicks a link that opens a new browser tab and returns that tab once it has loaded.
   * @param link - The link to click (for example a documentation link with target=_blank).
   * @returns The new tab.
   */
  async openInNewTab(link: Locator): Promise<Page> {
    const [tab] = await Promise.all([this.page.context().waitForEvent('page'), link.click()]);
    await tab.waitForLoadState('domcontentloaded');
    return tab;
  }
}
