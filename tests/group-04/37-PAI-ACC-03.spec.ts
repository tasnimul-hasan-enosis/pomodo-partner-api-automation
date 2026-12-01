import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';
// Blocked by Q-15 (exact code and wording of the 403 response).
test(tc('37-PAI-ACC-03'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with API_KEY_PARTNER_GLOBALLY_DISABLED; HTTP 403.
  const res = await partnerApi.getInventory({ apiKey: env.apiKeys.partnerGloballyDisabled });
  expect(res.status).toBe(403);
  // TODO(Q-15): assert the exact error.code and error.message.
});
