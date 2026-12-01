import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';
// Blocked by Q-12 (what plain HTTP must do: redirect or reject).
test(tc('42-PAI-ERR-02'), async ({ partnerApi }) => {
  // Step 1: Send the GET request to the http:// address with API_KEY_A; the data is not served.
  const outcome = await partnerApi
    .getInventory({ apiKey: env.apiKeys.a, baseUrl: env.apiBaseUrl.replace(/^https:/, 'http:'), maxRedirects: 0 })
    .then(
      (res) => res.status,
      () => 'connection refused',
    );
  expect(outcome).not.toBe(200);
  // TODO(Q-12): assert the exact behaviour (redirect status or explicit rejection).
});
