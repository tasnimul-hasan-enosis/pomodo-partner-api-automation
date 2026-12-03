import type { Locator, Page } from '@playwright/test';
import { DataTable } from '../components/DataTable';
import { BasePage } from './BasePage';
import { ProductDetailsPage } from './ProductDetailsPage';

/** Inventory > Products at /Inventory/Products: product search filters and the result grid (observed on QA on 2026-12-03). */
export class ProductsPage extends BasePage {
  /** Item Code filter. */
  readonly itemCodeFilter: Locator;
  /** Description filter. */
  readonly descriptionFilter: Locator;
  /** Active? filter (Active, Inactive, Both). */
  readonly activeFilter: Locator;
  /** Tax group filter. Its label reads "Department" and its id is duplicated, so it is found by its first option. */
  readonly taxGroupFilter: Locator;
  /** Search button (its accessible name starts with a Font Awesome glyph; the second match is in a hidden dialog). */
  readonly searchButton: Locator;
  /** Result grid (Item Code, Description, ..., Active, Qty on Hand, Qty Committed, ..., Price, Tax Group, ...). */
  readonly grid: DataTable;
  /** "Showing 1 - 10 of N" text under the grid. */
  readonly resultInfo: Locator;

  /**
   * Creates the page object.
   * @param page - The Playwright page (signed in as a Tech User).
   */
  constructor(page: Page) {
    super(page);
    this.itemCodeFilter = page.getByLabel('Item Code');
    this.descriptionFilter = page.getByLabel('Description');
    this.activeFilter = page.locator('#active-filter');
    this.taxGroupFilter = page.locator('select').filter({ has: page.locator('option', { hasText: 'Select Tax' }) });
    this.searchButton = page.getByRole('button', { name: /^\W*Search$/ }).first();
    this.grid = new DataTable(page.locator('table.configurable-grid'));
    this.resultInfo = page.locator('.page-summary', { hasText: 'Showing' });
  }

  /** Opens Inventory > Products. */
  async open(): Promise<void> {
    await this.goto('/Inventory/Products');
  }

  /** Clicks Search and waits for the grid data. */
  async search(): Promise<void> {
    await Promise.all([this.page.waitForResponse((r) => r.url().includes('/Inventory/ProductsData')), this.searchButton.click()]);
  }

  /**
   * Opens a product of the grid in this tab (the grid link opens a new tab, so its address is followed instead).
   * @param itemCode - Item Code shown in the grid.
   * @returns The product page, already loaded.
   */
  async openProduct(itemCode: string): Promise<ProductDetailsPage> {
    const href = (await this.page.getByRole('link', { name: itemCode, exact: true }).first().getAttribute('href')) ?? '';
    const product = new ProductDetailsPage(this.page);
    await product.open(href.split('/').pop() ?? '');
    return product;
  }
}
