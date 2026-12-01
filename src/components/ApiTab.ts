import { expect, type Locator, type Page } from '@playwright/test';
import { PartnerPanel } from './PartnerPanel';

/** The API tab of Tech User Config. TODO(MCP): provisional locators. */
export class ApiTab {
  /**
   * Creates the component.
   * @param page - The Playwright page that shows the tab.
   */
  constructor(private readonly page: Page) {}

  /** The "API" tab header. */
  get tabHeader(): Locator {
    return this.page.getByRole('tab', { name: /^api$/i });
  }

  /** The partner dropdown. */
  get partnerDropdown(): Locator {
    return this.page.getByRole('combobox', { name: /partner/i });
  }

  /** The Add Partner button. */
  get addPartnerButton(): Locator {
    return this.page.getByRole('button', { name: /add partner/i });
  }

  /** Clicks the API tab and waits until the Add Partner button shows. */
  async open(): Promise<void> {
    await this.tabHeader.click();
    await expect(this.addPartnerButton).toBeVisible();
  }

  /**
   * Reads the partners offered in the dropdown.
   * @returns The option texts.
   */
  async partnerOptions(): Promise<string[]> {
    return (await this.partnerDropdown.locator('option').allInnerTexts()).map((t) => t.trim());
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
   * Checks whether a partner panel is shown.
   * @param name - Partner name.
   * @returns True when the panel is visible.
   */
  async hasPanel(name: string): Promise<boolean> {
    return this.panel(name).root.isVisible();
  }

  /**
   * Selects a partner in the dropdown and clicks Add Partner.
   * @param name - Partner name to add.
   * @returns The new partner panel.
   */
  async addPartner(name: string): Promise<PartnerPanel> {
    await this.partnerDropdown.selectOption({ label: name });
    await this.addPartnerButton.click();
    const panel = this.panel(name);
    await expect(panel.root).toBeVisible();
    return panel;
  }

  /**
   * Removes a partner (with confirmation) when its panel exists; does nothing otherwise.
   * @param name - Partner name to remove.
   */
  async removePartnerIfPresent(name: string): Promise<void> {
    if (await this.hasPanel(name)) await this.panel(name).remove(true);
  }
}
