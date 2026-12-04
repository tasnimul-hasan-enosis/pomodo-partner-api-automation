import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('20-PAI-FLD-02'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with API_KEY_A.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);
  expect(res.body.products.length, 'products in the response (an empty catalog would pass every check vacuously)').toBeGreaterThan(0);

  // Step 2: Check the type of id and item_code of every product; both are strings. The list shows products that break the rule.
  const notStrings = res.body.products.filter((p) => typeof p.id !== 'string' || typeof p.item_code !== 'string');
  expect(notStrings.map((p) => p.id)).toEqual([]);
});
