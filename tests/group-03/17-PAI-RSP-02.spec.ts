import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('17-PAI-RSP-02'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with API_KEY_A.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);

  // Step 2: Compare count with the number of items in products; they are equal.
  expect(res.body.count).toBe(res.body.products.length);
});
