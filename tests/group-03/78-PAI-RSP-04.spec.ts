import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('78-PAI-RSP-04'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with API_KEY_A and no query string; HTTP 200, note count and the product ids.
  const plain = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(plain.status).toBe(200);
  const ids = new Set(plain.body.products.map((p) => p.id));

  // Step 2: Send it again with ?limit=10&offset=5; HTTP 200 with the same count and the same product ids.
  const paged = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a, query: { limit: 10, offset: 5 } });
  expect(paged.status).toBe(200);
  expect(paged.body.count).toBe(plain.body.count);
  expect(paged.body.products.map((p) => p.id).filter((id) => !ids.has(id))).toEqual([]);
  expect(paged.body.products.length).toBe(ids.size);

  // Step 3: Send it again with ?location_id=0&active=false&id=<first id>; the same count and ids (the key decides the store).
  const filtered = await partnerApi.getInventory<InventoryResponse>({
    apiKey: env.apiKeys.a,
    query: { location_id: 0, active: 'false', id: plain.body.products[0].id },
  });
  expect(filtered.status).toBe(200);
  expect(filtered.body.count).toBe(plain.body.count);
  expect(filtered.body.products.map((p) => p.id).filter((id) => !ids.has(id))).toEqual([]);
  expect(filtered.body.products.length).toBe(ids.size);
});
