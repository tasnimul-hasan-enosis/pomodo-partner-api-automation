import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Needs NO_TAX_PRODUCT_ID in .env (PRE-2).
test(tc('25-PAI-TAX-02'), async ({ partnerApi }) => {
  test.skip(!env.products.noTaxId, 'NO_TAX_PRODUCT_ID is not set in .env');

  // Step 1: Send the GET request with API_KEY_A.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);

  // Step 2: Find the QA product with no tax group; taxes is an empty array.
  const product = res.body.products.find((p) => p.id === env.products.noTaxId);
  expect(product, 'product without tax group in the response').toBeDefined();
  expect(product?.taxes).toEqual([]);
});
