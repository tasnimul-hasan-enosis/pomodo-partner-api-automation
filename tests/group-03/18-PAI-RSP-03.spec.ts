import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('18-PAI-RSP-03'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with header Accept-Encoding: gzip.
  const res = await partnerApi.getInventory({ apiKey: env.apiKeys.a, headers: { 'Accept-Encoding': 'gzip' } });
  expect(res.status).toBe(200);

  // Step 2: Read the response headers; Content-Encoding is gzip.
  expect(res.headers['content-encoding']).toBe('gzip');
});
