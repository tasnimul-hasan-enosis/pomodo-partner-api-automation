import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

const body = '{"products":[]}';
const json = { 'Content-Type': 'application/json' };

test(tc('83-PAI-ERR-03'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with API_KEY_A; HTTP 200, note count.
  const before = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(before.status).toBe(200);

  // Step 2: Send POST with API_KEY_A and {"products":[]}; not a 2xx status and no product list.
  const post = await partnerApi.getInventory({ apiKey: env.apiKeys.a, method: 'POST', headers: json, data: body });
  expect(post.status).toBeGreaterThanOrEqual(300);
  expect(post.body?.products).toBeUndefined();

  // Step 3: Send PUT with the same key and body; not a 2xx status and no product list.
  const put = await partnerApi.getInventory({ apiKey: env.apiKeys.a, method: 'PUT', headers: json, data: body });
  expect(put.status).toBeGreaterThanOrEqual(300);
  expect(put.body?.products).toBeUndefined();

  // Step 4: Send DELETE with the same key; not a 2xx status and no product list.
  const del = await partnerApi.getInventory({ apiKey: env.apiKeys.a, method: 'DELETE' });
  expect(del.status).toBeGreaterThanOrEqual(300);
  expect(del.body?.products).toBeUndefined();

  // Step 5: Send PATCH with the same key and body; not a 2xx status and no product list.
  const patch = await partnerApi.getInventory({ apiKey: env.apiKeys.a, method: 'PATCH', headers: json, data: body });
  expect(patch.status).toBeGreaterThanOrEqual(300);
  expect(patch.body?.products).toBeUndefined();

  // Step 6: Send the GET request of step 1 again; HTTP 200 with the same count.
  const after = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(after.status).toBe(200);
  expect(after.body.count).toBe(before.body.count);
});
