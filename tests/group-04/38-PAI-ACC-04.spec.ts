import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';
// Q-15: the 403 message uses generic partner wording.
test(tc('38-PAI-ACC-04'), async ({ partnerApi }) => {
  // Step 1: Send the request of 35-PAI-ACC-01 and read error.message; HTTP 403 and the message does not contain "City Hive".
  const res = await partnerApi.getInventory({ apiKey: env.apiKeys.partnerDisabled });
  expect(res.status).toBe(403);
  expect(res.body.error.message).not.toMatch(/city ?hive/i);
});
