import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('23-PAI-FLD-05'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with API_KEY_A.
  const first = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(first.status).toBe(200);

  // Step 2: Note the product ids and send the same request again.
  const second = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(second.status).toBe(200);

  // Step 3: Compare the ids of both pulls; every id of the first pull is in the second pull.
  const secondIds = second.body.products.map((p) => p.id);
  const missing = first.body.products.map((p) => p.id).filter((id) => !secondIds.includes(id));
  expect(missing).toEqual([]);
});
