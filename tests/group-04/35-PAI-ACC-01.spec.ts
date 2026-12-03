import { errorSchema } from '../../src/api/inventory.schema';
import { schemaErrors } from '../../src/api/schema';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Q-15: 403. The exact error.code and error.message are not specified.
test(tc('35-PAI-ACC-01'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with API_KEY_PARTNER_DISABLED; HTTP 403 with an {error:{code,message}} body.
  const res = await partnerApi.getInventory({ apiKey: env.apiKeys.partnerDisabled });
  expect(res.status).toBe(403);
  expect(schemaErrors(res.body, errorSchema)).toEqual([]);
});
