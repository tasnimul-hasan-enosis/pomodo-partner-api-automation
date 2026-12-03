import type { Locator, Page } from '@playwright/test';
import { ApiInfoPartnerPanel } from './ApiInfoPartnerPanel';

/**
 * The read-only "API Info" fieldset in Company Details > Web Info (`fieldset#api-info`, accessible as the
 * group "API Info"; observed live on QA on 2026-12-03, with and without a City Hive partner).
 */
export class ApiInfoFieldset {
  /** The API Info fieldset. */
  readonly root: Locator;
  /** The Gift Card Info fieldset (rendered only when the retailer has the Pomodo Gift Card active). */
  readonly giftCardFieldset: Locator;
  /** The note that tells the Non-Tech User to contact Pomodo support. */
  readonly contactSupportNote: Locator;
  /** The "View the Partner API documentation" link. */
  readonly docsLink: Locator;
  /** The message shown when the location has no partner (observed live on 2026-12-03). */
  readonly emptyState: Locator;
  /** Any button that would let a Non-Tech User change the API setup (there must be none). Icon-tolerant names. */
  readonly managementControls: Locator;

  /**
   * Creates the component.
   * @param page - The Playwright page that shows the fieldset.
   */
  constructor(private readonly page: Page) {
    this.root = page.getByRole('group', { name: 'API Info', exact: true });
    this.giftCardFieldset = page.getByRole('group', { name: 'Gift Card Info', exact: true });
    this.contactSupportNote = this.root.getByText('To add, change or revoke an API key or partner, please contact Pomodo support.');
    this.docsLink = this.root.getByRole('link', { name: 'View the Partner API documentation' });
    this.emptyState = this.root.getByText('No API partners have been set up for this location.');
    this.managementControls = this.root.getByRole('button', {
      name: /^\W*(Add Partner|Generate Key|Regenerate|Revoke|Remove Partner|Edit|Save)\W*$/,
    });
  }

  /**
   * Gets the panel of a partner.
   * @param name - Partner name, for example "City Hive".
   * @returns The read-only panel component.
   */
  partner(name: string): ApiInfoPartnerPanel {
    return new ApiInfoPartnerPanel(this.page, name);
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
