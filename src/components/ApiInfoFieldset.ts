import { type Locator, type Page } from '@playwright/test';

/** The read-only "API Info" fieldset in Company Details > Web Info. TODO(MCP): provisional locators. */
export class ApiInfoFieldset {
  /** The API Info fieldset. */
  readonly root: Locator;
  /** The Gift Card Info fieldset (used to check the position of API Info). */
  readonly giftCardFieldset: Locator;

  /**
   * Creates the component.
   * @param page - The Playwright page that shows the fieldset.
   */
  constructor(page: Page) {
    this.root = page
      .locator('fieldset')
      .filter({ hasText: /api info/i })
      .first();
    this.giftCardFieldset = page
      .locator('fieldset')
      .filter({ hasText: /gift card info/i })
      .first();
  }

  /** The "contact support" note shown to Non-Tech Users. */
  get contactSupportNote(): Locator {
    return this.root.getByText(/contact (pomodo )?support/i);
  }

  /** Any button that would let a Non-Tech User change the API setup (there must be none). */
  get managementControls(): Locator {
    return this.root.getByRole('button', { name: /add|generate|regenerate|revoke|remove|edit/i });
  }

  /**
   * Finds the panel of one partner inside the fieldset.
   * @param name - Partner name.
   * @returns The panel locator.
   */
  partner(name: string): Locator {
    return this.root.locator('section, div').filter({ hasText: name }).last();
  }

  /**
   * Finds the Enabled/Disabled status text of a partner.
   * @param name - Partner name.
   * @returns The status locator.
   */
  statusOf(name: string): Locator {
    return this.partner(name)
      .getByText(/enabled|disabled/i)
      .first();
  }

  /**
   * Finds the key field of a partner.
   * @param name - Partner name.
   * @returns The key field locator.
   */
  keyField(name: string): Locator {
    return this.partner(name)
      .getByLabel(/api key/i)
      .first();
  }

  /**
   * Finds the Show button of a partner.
   * @param name - Partner name.
   * @returns The button locator.
   */
  showButton(name: string): Locator {
    return this.partner(name).getByRole('button', { name: /^show$/i });
  }

  /**
   * Finds the Copy button of a partner.
   * @param name - Partner name.
   * @returns The button locator.
   */
  copyButton(name: string): Locator {
    return this.partner(name).getByRole('button', { name: /copy/i });
  }

  /**
   * Finds the last-used text of a partner.
   * @param name - Partner name.
   * @returns The text locator.
   */
  lastUsed(name: string): Locator {
    return this.partner(name)
      .getByText(/last used/i)
      .first();
  }

  /**
   * Checks the vertical order of the two fieldsets.
   * @returns True when API Info is rendered below Gift Card Info.
   */
  async isBelowGiftCardInfo(): Promise<boolean> {
    const [api, gift] = await Promise.all([this.root.boundingBox(), this.giftCardFieldset.boundingBox()]);
    return !!api && !!gift && api.y > gift.y;
  }
}
