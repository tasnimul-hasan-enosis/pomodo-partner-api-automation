import { expect, type Locator, type Page } from '@playwright/test';
import { ConfirmDialog } from './ConfirmDialog';
import { iconLabel } from './iconLabel';
import { PartnerPanelBase, type EndpointName } from './PartnerPanelBase';
import { Toast } from './Toast';

/**
 * One editable partner panel (for example "City Hive") on Tech User Config Options > API.
 * Container `.api-partner-panel`; buttons, confirmations and messages observed live on QA on 2026-12-03 (Generate Key,
 * Show/Hide, Regenerate and Revoke re-checked live after the BUG-004 fix).
 */
export class PartnerPanel extends PartnerPanelBase {
  /** The Generate Key button (shown while the partner has no key). */
  readonly generateButton: Locator;
  /** The Regenerate button. */
  readonly regenerateButton: Locator;
  /** The Revoke button. */
  readonly revokeButton: Locator;
  /** The Remove Partner button. */
  readonly removeButton: Locator;
  /** The confirmation dialog of Regenerate, Revoke and Remove Partner. */
  readonly confirmDialog: ConfirmDialog;
  /** The success and error messages. */
  readonly toast: Toast;

  /**
   * Creates the component.
   * @param page - The Playwright page that shows the panel.
   * @param partnerName - Name shown in the panel header, for example "City Hive".
   */
  constructor(page: Page, partnerName: string) {
    super(page, page.locator('#api-tab .api-partner-panel'), partnerName);
    this.generateButton = this.root.getByRole('button', { name: iconLabel('Generate Key') });
    this.regenerateButton = this.root.getByRole('button', { name: iconLabel('Regenerate') });
    this.revokeButton = this.root.getByRole('button', { name: iconLabel('Revoke') });
    this.removeButton = this.root.getByRole('button', { name: iconLabel('Remove Partner') });
    this.confirmDialog = new ConfirmDialog(page);
    this.toast = new Toast(page);
  }

  /**
   * Switches the API Status button to the wanted state; the change is saved at once.
   * @param on - True for Enabled, false for Disabled.
   */
  async setEnabled(on: boolean): Promise<void> {
    if ((await this.isEnabled()) === on) return;
    await this.statusToggle.click();
    await this.toast.expectSuccess('Successfully saved.');
    await expect(this.statusToggle).toHaveText(on ? 'Enabled' : 'Disabled');
  }

  /**
   * Selects or clears an endpoint toggle; the change is saved at once.
   * @param name - The endpoint, normally Inventory.
   * @param on - True to select, false to clear.
   */
  async setEndpoint(name: EndpointName, on: boolean): Promise<void> {
    if ((await this.isEndpointSelected(name)) === on) return;
    await this.endpoint(name).click();
    await this.toast.expectSuccess('Successfully saved.');
  }

  /** Clicks Generate Key and waits until the key and the Show button are shown. */
  async generateKey(): Promise<void> {
    await this.generateButton.click();
    await this.toast.expectSuccess('API key generated.');
    await expect(this.showButton).toBeVisible();
  }

  /**
   * Clicks Regenerate and answers the confirmation.
   * @param confirm - True to click YES (default), false to click NO.
   */
  async regenerate(confirm = true): Promise<void> {
    await this.regenerateButton.click();
    await this.confirmDialog.answer(confirm);
    if (confirm) await this.toast.expectSuccess('API key regenerated.');
  }

  /**
   * Clicks Revoke and answers the confirmation.
   * @param confirm - True to click YES (default), false to click NO.
   */
  async revoke(confirm = true): Promise<void> {
    await this.revokeButton.click();
    await this.confirmDialog.answer(confirm);
    if (confirm) await this.toast.expectSuccess('API key revoked.');
  }

  /**
   * Clicks Remove Partner and answers the confirmation.
   * @param confirm - True to click YES (default), false to click NO.
   */
  async remove(confirm = true): Promise<void> {
    await this.removeButton.click();
    await this.confirmDialog.answer(confirm);
    if (confirm) {
      await this.toast.expectSuccess('Partner removed.');
      await expect(this.root).toBeHidden();
    }
  }
}
