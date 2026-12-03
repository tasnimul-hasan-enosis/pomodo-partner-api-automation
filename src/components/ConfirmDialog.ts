import { expect, type Locator, type Page } from '@playwright/test';

/**
 * The bootbox confirmation used by Regenerate, Revoke and Remove Partner (`bootbox.confirm`).
 * Observed live on QA on 2026-12-03 (Remove Partner): the buttons read **NO** (`data-bb-handler="cancel"`) and
 * **YES** (`data-bb-handler="confirm"`), and the open dialog keeps `aria-hidden="true"`, so it is absent from the
 * accessibility tree and role locators cannot see its buttons. The buttons are therefore located by their bootbox
 * handler and their labels are checked as text.
 */
export class ConfirmDialog {
  /** The dialog element. */
  readonly dialog: Locator;
  /** The question text. */
  readonly message: Locator;
  /** The YES button that confirms the action. */
  readonly yesButton: Locator;
  /** The NO button that cancels the action. */
  readonly noButton: Locator;

  /**
   * Creates the component.
   * @param page - The Playwright page that shows the dialog.
   */
  constructor(page: Page) {
    this.dialog = page.locator('.bootbox.modal');
    this.message = this.dialog.locator('.bootbox-body');
    this.yesButton = this.dialog.locator('button[data-bb-handler="confirm"]');
    this.noButton = this.dialog.locator('button[data-bb-handler="cancel"]');
  }

  /** Confirms the action with YES and waits until the dialog closes. */
  async confirm(): Promise<void> {
    await expect(this.dialog).toBeVisible();
    await this.yesButton.click();
    await expect(this.dialog).toBeHidden();
  }

  /** Cancels the action with NO and waits until the dialog closes. */
  async cancel(): Promise<void> {
    await expect(this.dialog).toBeVisible();
    await this.noButton.click();
    await expect(this.dialog).toBeHidden();
  }

  /**
   * Answers the open dialog.
   * @param confirm - True to click YES, false to click NO.
   */
  async answer(confirm: boolean): Promise<void> {
    if (confirm) await this.confirm();
    else await this.cancel();
  }
}
