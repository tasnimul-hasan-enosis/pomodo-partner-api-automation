import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Inventory > Products > (product) at /Inventory/Product/<id> (observed on QA on 2026-12-03 with scripted Chromium).
 *
 * The page has one tab pane per section (#details, #inventory, #pricing, ...), and every pane has its own
 * Save / Save & Continue links, so locators are scoped to the pane. Fields use Knockout `value` bindings, which
 * only update on `change`; the Save links do not take focus, so every field is left with Tab before saving.
 *
 * Every change made through this page object is recorded, and {@link restoreChanges} puts the original values
 * back (the `productUi` fixture calls it after each test).
 */
export class ProductDetailsPage extends BasePage {
  /** Basic Details pane. */
  readonly details: Locator;
  /** Inventory pane. */
  readonly inventory: Locator;
  /** Pricing pane. */
  readonly pricing: Locator;
  /** Item Description field (Basic Details); filled once the product has loaded. */
  readonly descriptionInput: Locator;
  /** Qty On Hand field of Basic Details (editable; the copy on the Inventory tab is read-only). */
  readonly quantityOnHandInput: Locator;
  /**
   * Tax Group select of Basic Details. Its label is not usable: it points at a duplicated id (`basic-category`),
   * so the select is found by its options binding.
   */
  readonly taxGroupSelect: Locator;
  /** Save & Continue link of Basic Details (saves and stays on the product). */
  readonly saveDetailsButton: Locator;
  /** Qty Committed (Going Out) field of the Inventory tab (read-only; filled by orders). */
  readonly quantityCommittedInput: Locator;
  /** The "Price Level for <name>" dialog of the Pricing tab. */
  readonly priceLevelDialog: Locator;
  /** Price for this Level field of the price level dialog. */
  readonly priceLevelInput: Locator;
  /** Save button of the price level dialog (saves at once; no page Save needed). */
  readonly priceLevelSaveButton: Locator;

  /** Product shown at the moment (set by open). */
  private productId = '';
  /** Undo steps of the changes made through this page object, oldest first. */
  private readonly undo: Array<() => Promise<void>> = [];

  /**
   * Creates the page object.
   * @param page - The Playwright page (signed in as the Tech User of the product's retailer).
   */
  constructor(page: Page) {
    super(page);
    this.details = page.locator('#details');
    this.inventory = page.locator('#inventory');
    this.pricing = page.locator('#pricing');
    this.descriptionInput = this.details.getByLabel('Item Description');
    this.quantityOnHandInput = this.details.getByLabel('Qty On Hand');
    this.taxGroupSelect = this.details.locator('select[data-bind*="options: TaxGroups"]');
    this.saveDetailsButton = this.details.locator('a.btn', { hasText: 'Save & Continue' });
    this.quantityCommittedInput = this.inventory.locator('.form-group', { hasText: 'Qty Committed (Going Out)' }).locator('input');
    this.priceLevelDialog = page.locator('#edit-price-level-modal');
    this.priceLevelInput = this.priceLevelDialog.getByLabel('Price for this Level');
    this.priceLevelSaveButton = this.priceLevelDialog.locator('button', { hasText: 'Save' });
  }

  /**
   * Opens a product and waits until its data is shown.
   * @param productId - Product id (the `id` of the inventory API, the number in /Inventory/Product/<id>).
   */
  async open(productId: string): Promise<void> {
    this.productId = productId;
    await this.goto(`/Inventory/Product/${productId}`);
    await expect(this.descriptionInput).not.toHaveValue('', { timeout: 30_000 });
  }

  /**
   * Opens a tab of the product (Basic Details, Inventory, Pricing, ...).
   * @param name - Visible tab name.
   */
  async openTab(name: 'Basic Details' | 'Inventory' | 'Pricing'): Promise<void> {
    await this.page.getByRole('tab', { name, exact: true }).click();
  }

  /**
   * Reads Qty On Hand.
   * @returns The quantity shown on Basic Details.
   */
  async quantityOnHand(): Promise<number> {
    return Number(await this.quantityOnHandInput.inputValue());
  }

  /**
   * Reads Qty Committed (Going Out) on the Inventory tab.
   * @returns The committed quantity.
   */
  async quantityCommitted(): Promise<number> {
    await this.openTab('Inventory');
    return Number(await this.quantityCommittedInput.inputValue());
  }

  /**
   * Reads the selected tax group.
   * @returns Its name ("Non Taxable" when none is set).
   */
  async taxGroup(): Promise<string> {
    return (await this.taxGroupSelect.locator('option:checked').innerText()).trim();
  }

  /**
   * Sets Qty On Hand on Basic Details and saves ("Successfully updated product"). The old value is restored by restoreChanges.
   * @param quantity - New quantity on hand.
   */
  async setQuantityOnHand(quantity: number): Promise<void> {
    const id = this.productId;
    const old = await this.quantityOnHand();
    await this.saveQuantityOnHand(quantity);
    this.undo.push(async () => {
      await this.open(id);
      await this.saveQuantityOnHand(old);
    });
  }

  /**
   * Selects a tax group on Basic Details and saves. The old tax group is restored by restoreChanges.
   * @param name - Tax group name as listed (for example "PA Tax Group").
   */
  async setTaxGroup(name: string): Promise<void> {
    const id = this.productId;
    const old = await this.taxGroup();
    await this.saveTaxGroup(name);
    this.undo.push(async () => {
      await this.open(id);
      await this.saveTaxGroup(old);
    });
  }

  /**
   * Changes the price of a price level on the Pricing tab (the dialog saves at once: "Successfully updated price level.").
   * The Base Price has no level dialog; use another level.
   * @param priceLevelId - The `price_level_id` of the inventory API (for example 261).
   * @param price - New price.
   * @param oldPrice - Current price, restored by restoreChanges.
   */
  async setPriceLevelPrice(priceLevelId: number, price: number, oldPrice: number): Promise<void> {
    const id = this.productId;
    await this.savePriceLevelPrice(priceLevelId, price);
    this.undo.push(async () => {
      await this.open(id);
      await this.savePriceLevelPrice(priceLevelId, oldPrice);
    });
  }

  /** Puts back, newest first, every value changed through this page object, then forgets the changes. */
  async restoreChanges(): Promise<void> {
    while (this.undo.length) await this.undo.pop()!();
  }

  /**
   * Fills Qty On Hand and saves Basic Details.
   * @param quantity - Quantity to save.
   */
  private async saveQuantityOnHand(quantity: number): Promise<void> {
    await this.quantityOnHandInput.fill(String(quantity));
    await this.quantityOnHandInput.press('Tab');
    await this.saveDetails();
  }

  /**
   * Selects a tax group and saves Basic Details.
   * @param name - Tax group name.
   */
  private async saveTaxGroup(name: string): Promise<void> {
    await this.taxGroupSelect.selectOption({ label: name });
    await this.saveDetails();
  }

  /** Clicks Save & Continue of Basic Details and waits for the success message. */
  private async saveDetails(): Promise<void> {
    await this.saveDetailsButton.click();
    await this.toast.expectSuccess('Successfully updated product');
  }

  /**
   * Opens the price level dialog, enters the price and saves it.
   * @param priceLevelId - The `price_level_id` of the level.
   * @param price - Price to save.
   */
  private async savePriceLevelPrice(priceLevelId: number, price: number): Promise<void> {
    await this.openTab('Pricing');
    // The edit button carries the level id only in its Knockout binding (it has no text, label or title).
    await this.pricing.locator(`button[data-bind^="click:Price${priceLevelId}.onEditClickPriceLevel"]:visible`).click();
    await expect(this.priceLevelDialog).toBeVisible();
    await this.priceLevelInput.fill(String(price));
    await this.priceLevelInput.press('Tab');
    await this.priceLevelSaveButton.click();
    await this.toast.expectSuccess('Successfully updated price level.');
    await expect(this.priceLevelDialog).toBeHidden();
  }
}
