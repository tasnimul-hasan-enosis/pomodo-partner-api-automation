import { errorSchema } from '../../src/api/inventory.schema';
import { schemaErrors } from '../../src/api/schema';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Blocked by Q-15 (exact code and wording of the 403 response).
test(tc('35-PAI-ACC-01'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with API_KEY_PARTNER_DISABLED; HTTP 403 with an error body.
  const res = await partnerApi.getInventory({ apiKey: env.apiKeys.partnerDisabled });
  expect(res.status).toBe(403);
  expect(schemaErrors(res.body, errorSchema)).toEqual([]);
  // TODO(Q-15): assert the exact error.code and error.message.
});
