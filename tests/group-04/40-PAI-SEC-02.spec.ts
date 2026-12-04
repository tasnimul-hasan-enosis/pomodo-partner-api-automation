import type { InventoryResponse } from '../../src/api/types';
import { env, requireValue } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Assumption A-01: one key per partner per location.
test(tc('40-PAI-SEC-02'), async ({ partnerApi }) => {
  // SETUP (not a case step): the prerequisite data of PRE-1/PRE-2 must be in .env; an empty value stops with an error naming it.
  requireValue('RETAILER_B_ONLY_PRODUCT_ID', env.products.retailerBOnlyId);
  requireValue('API_KEY_B', env.apiKeys.b);

  // Step 1: Send the GET request with API_KEY_B; the product that exists only for retailer B is there (the id is real).
  const retailerB = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.b });
  expect(retailerB.status).toBe(200);
  expect(retailerB.body.products.map((p) => p.id)).toContain(env.products.retailerBOnlyId);

  // Step 2: Send the GET request with API_KEY_A.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);
  expect(res.body.products.length, 'products in the response of retailer A').toBeGreaterThan(0);

  // Step 3: Search the response for the product that exists only for retailer B; it is not there.
  expect(res.body.products.map((p) => p.id)).not.toContain(env.products.retailerBOnlyId);
});
