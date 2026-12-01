import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('16-PAI-RSP-01'), async ({ partnerApi }) => {
  // Step 1: Send GET /api/v1/partners/inventory with header X-Api-Key set to API_KEY_A.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);
  expect(res.headers['content-type']).toContain('application/json');

  // Step 2: Read the JSON body; it has a numeric count and an array products.
  expect(typeof res.body.count).toBe('number');
  expect(Array.isArray(res.body.products)).toBe(true);

  // Step 3: Look for location_id in the body; there is none.
  expect(res.body).not.toHaveProperty('location_id');
});
