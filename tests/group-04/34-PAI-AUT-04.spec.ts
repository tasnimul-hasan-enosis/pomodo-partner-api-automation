import { env, requireValue } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';
test(tc('34-PAI-AUT-04'), async ({ partnerApi }) => {
  // SETUP (not a case step): an empty API_KEY_A would send "?api_key=" and pass on the 401 without testing anything.
  const key = requireValue('API_KEY_A', env.apiKeys.a);

  // Step 1: Send GET /api/v1/partners/inventory?api_key=<API_KEY_A> without the X-Api-Key header; HTTP 401.
  const res = await partnerApi.getInventory({ apiKey: null, query: { api_key: key } });
  expect(res.status).toBe(401);
});
