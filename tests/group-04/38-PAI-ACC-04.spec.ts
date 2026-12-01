import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';
// Blocked by Q-15 (agreed wording of the 403 message).
test(tc('38-PAI-ACC-04'), async ({ partnerApi }) => {
  // Step 1: Send the request of 35-PAI-ACC-01 and read error.message.
  const res = await partnerApi.getInventory({ apiKey: env.apiKeys.partnerDisabled });
  expect(res.status).toBe(403);

  // Step 2: The message does not contain "City Hive".
  expect(res.body.error.message).not.toMatch(/city ?hive/i);
  // TODO(Q-15): assert the agreed wording.
});
