import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';
test(tc('33-PAI-AUT-03'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with the revoked key API_KEY_REVOKED; HTTP 401.
  const res = await partnerApi.getInventory({ apiKey: env.apiKeys.revoked });
  expect(res.status).toBe(401);
});
