import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';
// Q-15: 403. The exact error.code and error.message are not specified.
test(tc('36-PAI-ACC-02'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with API_KEY_ENDPOINT_DISABLED; HTTP 403.
  const res = await partnerApi.getInventory({ apiKey: env.apiKeys.endpointDisabled });
  expect(res.status).toBe(403);
});
