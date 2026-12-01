import { expect, type Locator, type Page } from '@playwright/test';

/** The confirmation dialog used by Regenerate, Revoke and Remove Partner. */
export class ConfirmDialog {
  /** The dialog element. */
  readonly dialog: Locator;

  /**
   * Creates the component.
   * @param page - The Playwright page that shows the dialog.
   */
  constructor(page: Page) {
    this.dialog = page.getByRole('dialog');
  }

  /** Confirms the action and waits until the dialog closes. */
  async confirm(): Promise<void> {
    await expect(this.dialog).toBeVisible();
    await this.dialog.getByRole('button', { name: /^(yes|confirm|ok|continue|regenerate|revoke|remove)/i }).click();
    await expect(this.dialog).toBeHidden();
  }

  /** Cancels the action and waits until the dialog closes. */
  async cancel(): Promise<void> {
    await expect(this.dialog).toBeVisible();
    await this.dialog.getByRole('button', { name: /^(no|cancel|close)/i }).click();
    await expect(this.dialog).toBeHidden();
  }
}
