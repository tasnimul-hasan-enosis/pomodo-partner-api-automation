import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('21-PAI-FLD-03'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with API_KEY_A.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);
  expect(res.body.products.length, 'products in the response (an empty catalog would pass every check vacuously)').toBeGreaterThan(0);

  // Step 2: Check cost of every product; it exists and is a number. The list shows products without a numeric cost.
  const withoutCost = res.body.products.filter((p) => typeof p.cost !== 'number');
  expect(withoutCost.map((p) => p.id)).toEqual([]);
});
