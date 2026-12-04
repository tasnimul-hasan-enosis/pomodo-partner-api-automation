import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Inventory > Buy Down/Price Changes at /Inventory/BuyDown (observed on QA retailer A with scripted Chromium on 2026-12-04,
 * after the module was activated).
 *
 * The module has no start or end date fields: **Create Buy Down** starts the sale at once (the base price becomes the buy
 * down price and the old one is kept as Saved Base Price) and **Remove Buy Down** ends it (the saved base price is put back).
 * "Exempt all Price Levels from Buy Downs" is on by default, so only the Base Price changes.
 *
 * Every buy down created through this page object is recorded, and {@link restoreChanges} removes the ones still active
 * (the `buyDownUi` fixture calls it after each test).
 */
export class BuyDownPage extends BasePage {
  /** The "Buy Down/Price Changes" page heading. */
  readonly heading: Locator;
  /** Item Code field of the product search filter. */
  readonly itemCodeFilter: Locator;
  /** Search button of the product search filter. */
  readonly searchButton: Locator;
  /** The Product Search grid (the first table of the page). */
  readonly productGrid: Locator;
  /** Create Buy Down button under the grid (single-product flow; the bulk one at the top needs a Buy Down Type). */
  readonly createBuyDownButton: Locator;
  /** Remove Buy Down button under the grid. */
  readonly removeBuyDownButton: Locator;
  /** The "Create/Remove Buy Down" dialog that lists the selected products. */
  readonly dialog: Locator;
  /** Buy Down Name field of the dialog (shown only when creating). */
  readonly buyDownNameInput: Locator;
  /** Save button of the dialog. */
  readonly dialogSaveButton: Locator;

  /** Item codes whose buy down was created through this page object and not removed yet. */
  private readonly active = new Set<string>();

  /**
   * Creates the page object.
   * @param page - The Playwright page (signed in as the Tech User of the product's retailer).
   */
  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Buy Down/Price Changes', level: 3 });
    this.itemCodeFilter = page.getByLabel('Item Code', { exact: true });
    this.searchButton = page.getByRole('button', { name: /Search$/ }); // the name starts with an icon glyph
    this.productGrid = page.locator('table').first();
    const footer = page.locator('.tab-footer');
    this.createBuyDownButton = footer.getByRole('button', { name: 'Create Buy Down' });
    this.removeBuyDownButton = footer.getByRole('button', { name: 'Remove Buy Down' });
    this.dialog = page.locator('#create-remove-buy-down');
    this.buyDownNameInput = this.dialog.getByLabel('Buy Down Name');
    this.dialogSaveButton = this.dialog.getByRole('button', { name: 'Save', exact: true });
  }

  /** Opens Buy Down/Price Changes. */
  async open(): Promise<void> {
    await this.goto('/Inventory/BuyDown');
    await expect(this.heading).toBeVisible({ timeout: 30_000 });
  }

  /**
   * Opens the page and searches one product by its item code.
   * @param itemCode - The product's `item_code` (inventory API) / Item Code (UI).
   */
  async search(itemCode: string): Promise<void> {
    await this.open();
    await this.itemCodeFilter.fill(itemCode);
    await Promise.all([this.page.waitForResponse(/\/Inventory\/GetBuyDownProductsData/), this.searchButton.click()]);
    await expect(this.row(itemCode)).toBeVisible();
  }

  /**
   * Finds the grid row of a product (after {@link search}).
   * @param itemCode - The product's item code.
   * @returns The row locator.
   */
  row(itemCode: string): Locator {
    return this.productGrid.locator('tbody tr').filter({ has: this.page.locator('td', { hasText: new RegExp(`^${itemCode}$`) }) });
  }

  /**
   * Reads one column of a product's grid row (after {@link search}).
   * @param itemCode - The product's item code.
   * @param column - Exact column header, for example "Buy Down Name" or "Saved Base Price".
   * @returns The trimmed cell text.
   */
  async cellText(itemCode: string, column: 'Buy Down Name' | 'Current Base Price' | 'Saved Base Price'): Promise<string> {
    const headers = (await this.productGrid.locator('thead th').allInnerTexts()).map((h) => h.trim());
    return (await this.row(itemCode).locator('td').nth(headers.indexOf(column)).innerText()).trim();
  }

  /**
   * Starts a sale: enters the buy down price of one product, selects it, clicks Create Buy Down and saves the dialog
   * ("Successfully applied buy down."). The buy down is removed again by restoreChanges.
   * @param itemCode - The product's item code.
   * @param price - Buy down (sale) price.
   * @param name - Buy Down Name, shown in the grid.
   */
  async createBuyDown(itemCode: string, price: number, name: string): Promise<void> {
    await this.search(itemCode);
    const row = this.row(itemCode);
    await row.getByRole('spinbutton').fill(String(price));
    await row.getByRole('spinbutton').press('Tab'); // Knockout value bindings update on change
    await row.getByRole('button', { name: 'Select' }).click();
    await this.createBuyDownButton.click();
    await expect(this.dialog).toBeVisible();
    await expect(this.dialog.locator('tbody tr', { hasText: itemCode })).toBeVisible();
    await this.buyDownNameInput.fill(name);
    await this.buyDownNameInput.press('Tab');
    await this.dialogSaveButton.click();
    await this.toast.expectSuccess('Successfully applied buy down.');
    this.active.add(itemCode);
  }

  /**
   * Ends a sale: selects one product, clicks Remove Buy Down and saves the dialog ("Successfully removed buy down.");
   * the saved base price becomes the base price again.
   * @param itemCode - The product's item code.
   */
  async removeBuyDown(itemCode: string): Promise<void> {
    await this.search(itemCode);
    await this.row(itemCode).getByRole('button', { name: 'Select' }).click();
    await this.removeBuyDownButton.click();
    await expect(this.dialog).toBeVisible();
    await expect(this.dialog.locator('tbody tr', { hasText: itemCode })).toBeVisible();
    await this.dialogSaveButton.click();
    await this.toast.expectSuccess('Successfully removed buy down.');
    this.active.delete(itemCode);
  }

  /** Removes every buy down created through this page object that is still active (also after a failed test). */
  async restoreChanges(): Promise<void> {
    for (const itemCode of [...this.active]) {
      await this.search(itemCode);
      if (await this.cellText(itemCode, 'Buy Down Name')) await this.removeBuyDown(itemCode);
      this.active.delete(itemCode);
    }
  }
}
