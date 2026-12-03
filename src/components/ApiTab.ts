import { expect, type Locator, type Page } from '@playwright/test';
import { AddPartnerDialog } from './AddPartnerDialog';
import { PartnerPanel } from './PartnerPanel';
import { Toast } from './Toast';

/** URL part of the AJAX call that loads the partner list when the API tab is first opened. */
const LOAD_PARTNERS = '/Configuration/GetApiPartners';

/** The API tab of Tech User Config Options (tab pane `#api-tab`, observed live on QA on 2026-12-03). */
export class ApiTab {
  /** The "API" tab header. */
  readonly tabHeader: Locator;
  /** The tab pane. */
  readonly root: Locator;
  /** The info banner at the top of the tab. */
  readonly introBanner: Locator;
  /** The Add Partner button that opens the Add Partner popup. */
  readonly addPartnerButton: Locator;
  /** The "View the Partner API documentation" link (opens /swagger/ui/index in a new tab). */
  readonly docsLink: Locator;
  /** The message shown when the location has no partner (observed live on 2026-12-03). */
  readonly emptyState: Locator;
  /** Every partner panel in the tab. */
  readonly panels: Locator;
  /** The partner name shown in each panel header, in display order (sorted by name, case-insensitive; observed 2026-12-03). */
  readonly partnerNames: Locator;
  /** The Add Partner popup. */
  readonly addPartnerDialog: AddPartnerDialog;
  /** The success and error messages. */
  readonly toast: Toast;

  /**
   * Creates the component.
   * @param page - The Playwright page that shows the tab.
   */
  constructor(private readonly page: Page) {
    this.tabHeader = page.getByRole('tab', { name: 'API', exact: true });
    this.root = page.locator('#api-tab');
    this.introBanner = this.root.getByText('Set up the integration partners that can pull data from this location');
    // The accessible name starts with a Font Awesome glyph (U+F067 "plus"), so allow leading non-word characters.
    this.addPartnerButton = this.root.getByRole('button', { name: /^\W*Add Partner$/ });
    this.docsLink = this.root.getByRole('link', { name: 'View the Partner API documentation' });
    this.emptyState = this.root.getByText('No partners have been added for this location yet.');
    this.panels = this.root.locator('.api-partner-panel');
    this.partnerNames = this.panels.locator('.panel-title [data-bind="text: PartnerName"]');
    this.addPartnerDialog = new AddPartnerDialog(page);
    this.toast = new Toast(page);
  }

  /**
   * Clicks the API tab and waits for the partner-list request. The list is fetched only the first time the
   * tab is opened after a page load, so call this once per page load (after goto or reload).
   * When the list loads successfully it also waits until the list (or the empty state) is rendered.
   */
  async open(): Promise<void> {
    const loaded = this.page.waitForResponse((r) => r.url().includes(LOAD_PARTNERS));
    await this.tabHeader.click();
    const response = await loaded;
    await expect(this.addPartnerButton).toBeVisible();
    if (response.ok()) await expect(this.emptyState.or(this.panels.first())).toBeVisible();
  }

  /** Clicks Add Partner and waits until the popup with the Partner Name field is shown. */
  async openAddPartnerPopup(): Promise<void> {
    await this.addPartnerButton.click();
    await expect(this.addPartnerDialog.nameInput).toBeVisible();
  }

  /**
   * Gets the panel of a partner (it may not exist yet).
   * @param name - Partner name, for example "City Hive".
   * @returns The panel component.
   */
  panel(name: string): PartnerPanel {
    return new PartnerPanel(this.page, name);
  }

  /**
   * Types a partner name into the open Add Partner popup, submits it and waits for the new panel.
   * @param name - Partner name to add, for example "City Hive".
   * @returns The new partner panel.
   */
  async submitPartnerName(name: string): Promise<PartnerPanel> {
    await this.addPartnerDialog.enterName(name);
    await this.addPartnerDialog.submit();
    await this.toast.expectSuccess('Partner added.');
    const panel = this.panel(name);
    await expect(panel.root).toBeVisible();
    return panel;
  }

  /**
   * Adds a partner: opens the Add Partner popup, enters the name and submits it.
   * @param name - Partner name to add.
   * @returns The new partner panel.
   */
  async addPartner(name: string): Promise<PartnerPanel> {
    await this.openAddPartnerPopup();
    return this.submitPartnerName(name);
  }

  /**
   * Removes a partner (confirmed) when its panel is shown; does nothing otherwise.
   * Relies on open() having waited for the partner list.
   * @param name - Partner name to remove.
   */
  async removePartnerIfPresent(name: string): Promise<void> {
    const panel = this.panel(name);
    if (await panel.root.isVisible()) await panel.remove(true);
  }
}
