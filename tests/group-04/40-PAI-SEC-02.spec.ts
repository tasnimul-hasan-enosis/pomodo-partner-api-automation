import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Needs RETAILER_B_ONLY_PRODUCT_ID in .env (PRE-2). Assumption A-01: one key per partner per location.
test(tc('40-PAI-SEC-02'), async ({ partnerApi }) => {
  test.skip(!env.products.retailerBOnlyId, 'RETAILER_B_ONLY_PRODUCT_ID is not set in .env');

  // Step 1: Send the GET request with API_KEY_A.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);

  // Step 2: Search the response for the product that exists only for retailer B; it is not there.
  expect(res.body.products.map((p) => p.id)).not.toContain(env.products.retailerBOnlyId);
});
