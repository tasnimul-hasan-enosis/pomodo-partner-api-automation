import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

test(tc('22-PAI-FLD-04'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with API_KEY_A.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);
  expect(res.body.products.length, 'products in the response (an empty catalog would pass every check vacuously)').toBeGreaterThan(0);

  // Step 2: Check created_at and updated_at of every product; they are ISO-8601 with an offset or Z.
  const badDates = res.body.products.filter((p) => !ISO.test(p.created_at) || !ISO.test(p.updated_at));
  expect(badDates.map((p) => p.id)).toEqual([]);
});
