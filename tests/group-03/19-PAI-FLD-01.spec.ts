import { inventoryResponseSchema } from '../../src/api/inventory.schema';
import { schemaErrors } from '../../src/api/schema';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('19-PAI-FLD-01'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with API_KEY_A.
  const res = await partnerApi.getInventory({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);
  expect(res.body.products?.length, 'products in the response (an empty catalog would pass the schema vacuously)').toBeGreaterThan(0);

  // Step 2: Validate the body against the JSON schema of the data mapping table; there are no problems.
  expect(schemaErrors(res.body, inventoryResponseSchema)).toEqual([]);
});
