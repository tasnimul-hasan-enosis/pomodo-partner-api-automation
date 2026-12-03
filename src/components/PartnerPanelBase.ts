import { expect, type Locator, type Page } from '@playwright/test';
import { DataTable } from './DataTable';
import { iconLabel } from './iconLabel';

/** Endpoints listed under Enabled Endpoints. Customers and Transactions carry the "(Coming soon)" suffix. */
export type EndpointName = 'Inventory' | 'Customers' | 'Transactions';

/** Mask character the server uses (U+2022, "•"). */
const MASK_CHAR = '•';

/**
 * Format of a masked key, confirmed live on QA on 2026-12-03 after the BUG-004 fix: the key's 3-character prefix
 * (two characters and an underscore), 16 mask characters and the key's last 4 characters, 23 characters in all
 * (for example `xx_••••••••••••••••1a2B`). Key characters are URL-safe Base64, so the last 4 may include `_` or `-`
 * (seen live: a suffix with `_`).
 */
export const MASKED_KEY = /^[A-Za-z0-9]{2}_•{16}[A-Za-z0-9_-]{4}$/;

/**
 * Builds the mask the server shows for a key (see MASKED_KEY).
 * @param key - The full API key.
 * @returns The key's first 3 characters, 16 mask characters and its last 4 characters.
 */
export function maskOf(key: string): string {
  return key.slice(0, 3) + MASK_CHAR.repeat(16) + key.slice(-4);
}

/** Class the Pomodo knockout `toggle` binding sets on a toggle button that is on (there is no aria-pressed). */
const TOGGLE_ON = 'toggle-active';

/**
 * What a partner panel shows on both screens: Tech User Config Options > API (editable) and
 * Company Details > Web Info > API Info (read only). Observed live on QA on 2026-12-03 and in the panel templates
 * of both pages: a collapsible header button with the partner name (between two Font Awesome arrows), the
 * "API Status" toggle button reading Enabled/Disabled (a check icon is added while Enabled), the endpoint toggle
 * buttons, and a key table. Without a key the table has only the API Key column and the text
 * "No API key has been generated for this partner."; with a key it adds Created On and Last Used, shows the key
 * in a `<code>` element (the server's masked key, or the full key after Show) and one Show/Hide toggle button.
 * Dates use the format MM/DD/YYYY h:mm:ss am/pm; an empty date reads "Never".
 */
export abstract class PartnerPanelBase {
  /** The panel element. */
  readonly root: Locator;
  /** The collapsible header button that shows the partner name. */
  readonly header: Locator;
  /** The API Status toggle button; its text is "Enabled" or "Disabled". */
  readonly statusToggle: Locator;
  /** The key table (API Key, then Created On and Last Used once a key exists, then the actions). */
  readonly keyTable: DataTable;
  /** The key as displayed: the server's masked key, or the full key after Show. */
  readonly keyValue: Locator;
  /** Text shown in the key table when the partner has no key. */
  readonly noKeyMessage: Locator;
  /** The Show/Hide button while it reads Show (the key is masked). */
  readonly showButton: Locator;
  /** The Show/Hide button while it reads Hide (the key is readable). */
  readonly hideButton: Locator;

  /**
   * Creates the component.
   * @param page - The Playwright page that shows the panel.
   * @param panels - All panels of this kind on the page (the subclass passes its container class).
   * @param partnerName - Name shown in the panel header, for example "City Hive".
   */
  protected constructor(
    protected readonly page: Page,
    panels: Locator,
    readonly partnerName: string,
  ) {
    this.header = page.getByRole('button', { name: iconLabel(partnerName) });
    this.root = panels.filter({ has: this.header });
    this.statusToggle = this.root.getByRole('button', { name: /^\W*(Enabled|Disabled)$/ });
    this.keyTable = new DataTable(this.root.getByRole('table'));
    this.keyValue = this.root.locator('code');
    this.noKeyMessage = this.root.getByText('No API key has been generated for this partner.');
    this.showButton = this.root.getByRole('button', { name: iconLabel('Show') });
    this.hideButton = this.root.getByRole('button', { name: iconLabel('Hide') });
  }

  /**
   * Finds the toggle button of an endpoint under Enabled Endpoints.
   * @param name - Inventory, Customers or Transactions.
   * @returns The button locator ("Customers (Coming soon)" for the endpoints not yet available).
   */
  endpoint(name: EndpointName): Locator {
    return this.root.getByRole('button', { name: new RegExp(`^\\W*${name}( \\(Coming soon\\))?$`) });
  }

  /**
   * Finds the "(Coming soon)" button of an endpoint that is not available yet.
   * @param name - Customers or Transactions.
   * @returns The button locator.
   */
  comingSoon(name: EndpointName): Locator {
    return this.root.getByRole('button', { name: `${name} (Coming soon)`, exact: true });
  }

  /**
   * Reads whether the partner is Enabled.
   * @returns True when the API Status button reads "Enabled".
   */
  async isEnabled(): Promise<boolean> {
    return (await this.statusToggle.innerText()).trim() === 'Enabled';
  }

  /**
   * Reads whether an endpoint toggle is selected.
   * @param name - Inventory, Customers or Transactions.
   * @returns True when the toggle button is on.
   */
  async isEndpointSelected(name: EndpointName): Promise<boolean> {
    return ((await this.endpoint(name).getAttribute('class')) ?? '').split(/\s+/).includes(TOGGLE_ON);
  }

  /**
   * Finds the Created On cell of the key table (the column exists only while the partner has a key).
   * @returns The cell locator.
   */
  async createdOn(): Promise<Locator> {
    return this.keyTable.cell('Created On');
  }

  /**
   * Finds the Last Used cell of the key table ("Never" until the key is used; exists only with a key).
   * @returns The cell locator.
   */
  async lastUsed(): Promise<Locator> {
    return this.keyTable.cell('Last Used');
  }

  /**
   * Checks whether the displayed key is masked. The page shows the server's masked key until Show is clicked
   * (template `DisplayedKey = RevealedKey() || MaskedKey()`), so the key is masked while the toggle reads Show and the
   * key text has the confirmed mask format (MASKED_KEY).
   * @param revealedKey - The full key, when known; the displayed text must then be exactly that key's mask (maskOf).
   * @returns True when the key is shown masked.
   */
  async isKeyMasked(revealedKey?: string): Promise<boolean> {
    if (!(await this.showButton.isVisible())) return false;
    const shown = (await this.keyValue.innerText()).trim();
    return MASKED_KEY.test(shown) && (revealedKey === undefined || shown === maskOf(revealedKey));
  }

  /**
   * Clicks Show and reads the readable key.
   * @returns The key.
   * @throws Error when the key text does not change after Show (it would still be the masked key).
   */
  async revealKey(): Promise<string> {
    if (await this.hideButton.isVisible()) return (await this.keyValue.innerText()).trim();
    const masked = (await this.keyValue.innerText()).trim();
    await this.showButton.click();
    await expect(this.hideButton).toBeVisible();
    await expect(this.keyValue, 'revealed API key differs from the masked key').not.toHaveText(masked);
    return (await this.keyValue.innerText()).trim();
  }

  /** Clicks Hide and waits until Show is offered again. */
  async hideKey(): Promise<void> {
    await this.hideButton.click();
    await expect(this.showButton).toBeVisible();
  }
}
