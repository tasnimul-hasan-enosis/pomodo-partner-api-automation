import { expect, type Locator, type Page } from '@playwright/test';

/** The Add Partner popup of Tech User Config Options > API (observed on QA, 2026-12-03). */
export class AddPartnerDialog {
  /** The popup (a Bootstrap modal with role dialog and the heading "Add Partner"). */
  readonly root: Locator;
  /** The popup heading. */
  readonly heading: Locator;
  /** The Partner Name field (max length 100). */
  readonly nameInput: Locator;
  /** The Add Partner button; disabled while the name is empty or only spaces. */
  readonly addButton: Locator;
  /** The Cancel control (an anchor without href, so it has no link role). */
  readonly cancelButton: Locator;
  /** The X button in the popup header. */
  readonly closeButton: Locator;

  /**
   * Creates the component.
   * @param page - The Playwright page that shows the popup.
   */
  constructor(page: Page) {
    this.heading = page.getByRole('heading', { name: 'Add Partner', exact: true });
    this.root = page.getByRole('dialog').filter({ has: this.heading });
    this.nameInput = this.root.getByLabel('Partner Name');
    this.addButton = this.root.getByRole('button', { name: 'Add Partner', exact: true });
    this.cancelButton = this.root.getByText('Cancel', { exact: true });
    this.closeButton = this.root.getByRole('button', { name: 'Close' });
  }

  /**
   * Types a partner name.
   * @param name - The partner name, for example "City Hive".
   */
  async enterName(name: string): Promise<void> {
    await this.nameInput.fill(name);
  }

  /** Clicks Add Partner and waits until the popup closes (it closes only when the server accepts the partner). */
  async submit(): Promise<void> {
    await this.addButton.click();
    await expect(this.root, 'Add Partner popup closes after a successful add').toBeHidden();
  }

  /** Clicks Cancel and waits until the popup closes. */
  async cancel(): Promise<void> {
    await this.cancelButton.click();
    await expect(this.root).toBeHidden();
  }

  /** Clicks the X button and waits until the popup closes. */
  async close(): Promise<void> {
    await this.closeButton.click();
    await expect(this.root).toBeHidden();
  }
}
