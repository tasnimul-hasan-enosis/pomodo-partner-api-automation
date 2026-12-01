import { expect, type Locator, type Page } from '@playwright/test';
import { ConfirmDialog } from './ConfirmDialog';

/**
 * One partner panel (for example "City Hive") on Tech User Config > API.
 * TODO(MCP): every locator below is provisional; refine it once the UI is deployed.
 * All selectors live here, so a UI change is a one-file fix.
 */
export class PartnerPanel {
  /** The panel element. */
  readonly root: Locator;
  private readonly confirmDialog: ConfirmDialog;

  /**
   * Creates the component.
   * @param page - The Playwright page that shows the panel.
   * @param partnerName - Name shown in the panel header, for example "City Hive".
   */
  constructor(
    page: Page,
    readonly partnerName: string,
  ) {
    this.root = page
      .locator('[data-testid="partner-panel"], .partner-panel, section, fieldset')
      .filter({ has: page.getByText(partnerName, { exact: true }) })
      .last();
    this.confirmDialog = new ConfirmDialog(page);
  }

  /** The Enabled/Disabled toggle (a switch or a checkbox). */
  get enabledToggle(): Locator {
    return this.root
      .getByRole('switch')
      .or(this.root.getByRole('checkbox', { name: /enabled/i }))
      .first();
  }

  /** The API key field (masked or readable). */
  get keyField(): Locator {
    return this.root.getByLabel(/api key/i).first();
  }

  /** The text that shows when the key was created. */
  get createdDate(): Locator {
    return this.root.getByText(/created/i).first();
  }

  /** The text that shows when the key was last used. */
  get lastUsed(): Locator {
    return this.root.getByText(/last used/i).first();
  }

  /** The Generate Key button. */
  get generateButton(): Locator {
    return this.root.getByRole('button', { name: /generate key/i });
  }

  /** The Show button that reveals the key. */
  get showButton(): Locator {
    return this.root.getByRole('button', { name: /^show$/i });
  }

  /** The Regenerate button. */
  get regenerateButton(): Locator {
    return this.root.getByRole('button', { name: /regenerate/i });
  }

  /** The Revoke button. */
  get revokeButton(): Locator {
    return this.root.getByRole('button', { name: /revoke/i });
  }

  /** The Remove Partner button. */
  get removeButton(): Locator {
    return this.root.getByRole('button', { name: /remove partner/i });
  }

  /**
   * Finds one checkbox under Enabled Endpoints.
   * @param name - Endpoint name such as "Inventory", "Customers" or "Transactions".
   * @returns The checkbox locator.
   */
  endpoint(name: string): Locator {
    return this.root.getByRole('checkbox', { name: new RegExp(name, 'i') });
  }

  /**
   * Finds the "coming soon" label of an endpoint.
   * @param name - Endpoint name such as "Customers".
   * @returns The label locator.
   */
  comingSoon(name: string): Locator {
    return this.root.getByText(new RegExp(`${name}.*(coming soon)|(coming soon).*${name}`, 'i'));
  }

  /**
   * Reads the toggle state.
   * @returns True when the partner is Enabled.
   */
  async isEnabled(): Promise<boolean> {
    return this.enabledToggle.isChecked();
  }

  /**
   * Checks whether the key is hidden.
   * @returns True when the key field is a password field or shows only dots or stars.
   */
  async isKeyMasked(): Promise<boolean> {
    const type = await this.keyField.getAttribute('type');
    if (type === 'password') return true;
    const value = (await this.keyField.inputValue().catch(() => this.keyField.innerText())).trim();
    return /^[•*●·]+$/.test(value) || /[•*●]{4,}/.test(value);
  }

  /**
   * Switches the toggle to the wanted state and waits for the result.
   * @param on - True for Enabled, false for Disabled.
   */
  async setEnabled(on: boolean): Promise<void> {
    if ((await this.isEnabled()) !== on) await this.enabledToggle.click();
    await expect(this.enabledToggle).toBeChecked({ checked: on });
  }

  /** Clicks Generate Key and waits until a key is shown. */
  async generateKey(): Promise<void> {
    await this.generateButton.click();
    await expect(this.keyField).toBeVisible();
  }

  /**
   * Clicks Show when it is offered and reads the key.
   * @returns The readable key.
   * @throws Error when the key is still masked.
   */
  async revealKey(): Promise<string> {
    if (await this.showButton.isVisible()) await this.showButton.click();
    const value = (await this.keyField.inputValue().catch(() => this.keyField.innerText())).trim();
    expect(value, 'revealed API key').not.toMatch(/^[•*●·]+$/);
    return value;
  }

  /**
   * Clicks Regenerate and answers the confirmation dialog.
   * @param confirm - True to confirm (default), false to cancel.
   */
  async regenerate(confirm = true): Promise<void> {
    await this.regenerateButton.click();
    if (confirm) await this.confirmDialog.confirm();
    else await this.confirmDialog.cancel();
  }

  /**
   * Clicks Revoke and answers the confirmation dialog.
   * @param confirm - True to confirm (default), false to cancel.
   */
  async revoke(confirm = true): Promise<void> {
    await this.revokeButton.click();
    if (confirm) await this.confirmDialog.confirm();
    else await this.confirmDialog.cancel();
  }

  /**
   * Clicks Remove Partner and answers the confirmation dialog.
   * @param confirm - True to confirm (default), false to cancel.
   */
  async remove(confirm = true): Promise<void> {
    await this.removeButton.click();
    if (confirm) await this.confirmDialog.confirm();
    else await this.confirmDialog.cancel();
  }
}
