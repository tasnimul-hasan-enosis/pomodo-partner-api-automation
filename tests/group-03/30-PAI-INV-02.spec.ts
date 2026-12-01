import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Needs NON_POSITIVE_QTY_PRODUCT_ID in .env (PRE-2).
test(tc('30-PAI-INV-02'), async ({ partnerApi }) => {
  test.skip(!env.products.nonPositiveQtyId, 'NON_POSITIVE_QTY_PRODUCT_ID is not set in .env');

  // Step 1: Send the GET request with API_KEY_A.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);

  // Step 2: Find the QA product with quantity 0 or below; it is present and quantity_on_hand is a number of 0 or below.
  const product = res.body.products.find((p) => p.id === env.products.nonPositiveQtyId);
  expect(product, 'product with quantity 0 or below in the response').toBeDefined();
  expect(product?.quantity_on_hand).toBeLessThanOrEqual(0);
});
