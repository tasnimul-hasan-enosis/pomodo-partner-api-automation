import { env, requireValue } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

/** Network errors that mean the server refused plain HTTP (not a DNS, certificate or client fault). */
const REFUSED = /ECONNREFUSED|ECONNRESET|socket hang up|EPROTO/;

test(tc('42-PAI-ERR-02'), async ({ partnerApi }) => {
  // SETUP (not a case step): fail on an empty API_KEY_A, so a refusal below cannot come from a missing key.
  const key = requireValue('API_KEY_A', env.apiKeys.a);

  // Step 1: Send the GET request to the http:// address with API_KEY_A; the data is not served. Accepted refusals: a
  // redirect to https://, a 4xx error without the catalog, or the connection refused by the server.
  const httpBase = env.apiBaseUrl.replace(/^https:/, 'http:');
  const outcome = await partnerApi.getInventory({ apiKey: key, baseUrl: httpBase, maxRedirects: 0 }).then(
    (res) => ({
      status: res.status,
      location: res.headers['location'] ?? '',
      body: typeof res.body === 'string' ? res.body : JSON.stringify(res.body),
      error: '',
    }),
    (e: Error) => ({ status: 0, location: '', body: '', error: e.message }),
  );
  if (outcome.status === 0) {
    expect(outcome.error, 'the request failed for a reason other than the server refusing plain HTTP').toMatch(REFUSED);
  } else if (outcome.status >= 300 && outcome.status < 400) {
    expect(outcome.location, 'a redirect must lead to https://').toMatch(/^https:\/\//);
  } else {
    expect(outcome.status, 'plain HTTP must answer with an error status').toBeGreaterThanOrEqual(400);
    expect(outcome.status).toBeLessThan(500);
  }
  expect(outcome.body, 'the catalog must not be served over plain HTTP').not.toContain('"products"');
});
