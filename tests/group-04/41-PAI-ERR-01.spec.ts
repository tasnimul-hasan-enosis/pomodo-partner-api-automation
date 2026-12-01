import { errorSchema } from '../../src/api/inventory.schema';
import { schemaErrors } from '../../src/api/schema';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('41-PAI-ERR-01'), async ({ partnerApi }) => {
  // Step 1: Send the GET request without a key; HTTP 401.
  const res = await partnerApi.getInventory({ apiKey: null });
  expect(res.status).toBe(401);

  // Step 2: Read the JSON body; it has error.code and error.message, both non-empty strings.
  expect(schemaErrors(res.body, errorSchema)).toEqual([]);
  // TODO(Q-12): assert the exact error.code values once they are confirmed.
});
