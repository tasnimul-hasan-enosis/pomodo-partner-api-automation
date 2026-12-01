import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';
// Blocked by Q-15 (exact code and wording of the 403 response).
test(tc('36-PAI-ACC-02'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with API_KEY_ENDPOINT_DISABLED; HTTP 403.
  const res = await partnerApi.getInventory({ apiKey: env.apiKeys.endpointDisabled });
  expect(res.status).toBe(403);
  // TODO(Q-15): assert the exact error.code and error.message.
});
