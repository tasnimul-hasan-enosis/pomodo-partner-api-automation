import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';
// Q-15: 403. The exact error.code and error.message are not specified.
test(tc('37-PAI-ACC-03'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with API_KEY_PARTNER_GLOBALLY_DISABLED; HTTP 403.
  const res = await partnerApi.getInventory({ apiKey: env.apiKeys.partnerGloballyDisabled });
  expect(res.status).toBe(403);
});
