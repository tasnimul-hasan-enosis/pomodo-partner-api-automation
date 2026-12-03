import type { Locator } from '@playwright/test';

/** A plain HTML table whose cells are found by column header text, so column order changes need no locator change. */
export class DataTable {
  /**
   * Creates the component.
   * @param root - The table element.
   */
  constructor(readonly root: Locator) {}

  /**
   * Reads the header texts in column order.
   * @returns The trimmed header texts.
   */
  async headers(): Promise<string[]> {
    return (await this.root.locator('thead th').allInnerTexts()).map((h) => h.trim());
  }

  /**
   * Finds the body cell under a column header.
   * @param column - Exact header text, for example "Last Used".
   * @param row - Zero-based body row (default 0).
   * @returns The cell locator.
   * @throws Error when the table has no column with that header.
   */
  async cell(column: string, row = 0): Promise<Locator> {
    const headers = await this.headers();
    const index = headers.indexOf(column);
    if (index < 0) throw new Error(`Column "${column}" not found; the table shows: ${JSON.stringify(headers)}`);
    return this.root.locator('tbody tr').nth(row).locator('td').nth(index);
  }
}
