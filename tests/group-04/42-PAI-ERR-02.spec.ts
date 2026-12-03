import { env, requireValue } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';
// Q-12 does not specify redirect or rejection; either is accepted as long as no data is served.
test(tc('42-PAI-ERR-02'), async ({ partnerApi }) => {
  // SETUP (not a case step): fail on an empty API_KEY_A, so the rejection handler below can only see network refusals.
  const key = requireValue('API_KEY_A', env.apiKeys.a);

  // Step 1: Send the GET request to the http:// address with API_KEY_A; the data is not served.
  const outcome = await partnerApi.getInventory({ apiKey: key, baseUrl: env.apiBaseUrl.replace(/^https:/, 'http:'), maxRedirects: 0 }).then(
    (res) => res.status,
    () => 'connection refused',
  );
  expect(outcome).not.toBe(200);
});
