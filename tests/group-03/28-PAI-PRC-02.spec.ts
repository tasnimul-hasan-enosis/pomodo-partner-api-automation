import type { InventoryResponse } from '../../src/api/types';
import { env, requireValue } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Needs SHARED_PRODUCT_ID and EXPECTED_PRICE_LEVEL_IDS in .env (PRE-2).
test(tc('28-PAI-PRC-02'), async ({ partnerApi }) => {
  // SETUP (not a case step): the prerequisite data of PRE-1/PRE-2 must be in .env; an empty value stops with an error naming it.
  requireValue('SHARED_PRODUCT_ID', env.products.sharedId);
  requireValue('EXPECTED_PRICE_LEVEL_IDS', env.products.expectedPriceLevelIds);

  // Step 1: Send the GET request with API_KEY_A.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);

  // Step 2: Find the QA shared product and list its price_level_id values; they equal the configured price levels.
  const product = res.body.products.find((p) => p.id === env.products.sharedId);
  expect(product, 'shared product in the response').toBeDefined();
  const expected = env.products.expectedPriceLevelIds.split(',').map(Number).sort();
  expect((product?.prices ?? []).map((x) => x.price_level_id).sort()).toEqual(expected);
});
