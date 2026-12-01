/**
 * Extension point for TD-01 (test-data strategy is not decided yet).
 * Implement one of: UiTestData (drives the app UI), ApiTestData (seed endpoint), DbTestData.
 * Specs only depend on this interface, so swapping strategies needs no spec changes.
 */
export interface TestDataProvider {
  setProductQuantity(productId: string, quantityOnHand: number): Promise<void>;
  setCommittedQuantity(productId: string, committed: number): Promise<void>;
  setProductPrice(productId: string, priceLevelId: number, price: number): Promise<void>;
  scheduleSale(productId: string, salePrice: number, start: Date, end: Date): Promise<void>;
  deactivateProduct(productId: string): Promise<void>;
  seedProducts(count: number): Promise<void>;
}

/**
 * Stops a test that needs test data while the strategy (TD-01) is undecided.
 * @throws Error always, naming TD-01.
 */
function notDecided(): never {
  throw new Error('TD-01: test-data strategy not implemented yet. Provide a TestDataProvider in src/testdata.');
}

/** Placeholder provider: every method fails with a clear TD-01 message. */
export class UnimplementedTestData implements TestDataProvider {
  /**
   * Not available yet (TD-01).
   * @throws Error always.
   */
  async setProductQuantity(): Promise<void> {
    notDecided();
  }
  /**
   * Not available yet (TD-01).
   * @throws Error always.
   */
  async setCommittedQuantity(): Promise<void> {
    notDecided();
  }
  /**
   * Not available yet (TD-01).
   * @throws Error always.
   */
  async setProductPrice(): Promise<void> {
    notDecided();
  }
  /**
   * Not available yet (TD-01).
   * @throws Error always.
   */
  async scheduleSale(): Promise<void> {
    notDecided();
  }
  /**
   * Not available yet (TD-01).
   * @throws Error always.
   */
  async deactivateProduct(): Promise<void> {
    notDecided();
  }
  /**
   * Not available yet (TD-01).
   * @throws Error always.
   */
  async seedProducts(): Promise<void> {
    notDecided();
  }
}
