import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';
test(tc('34-PAI-AUT-04'), async ({ partnerApi }) => {
  // Step 1: Send GET /api/v1/partners/inventory?api_key=<API_KEY_A> without the X-Api-Key header; HTTP 401.
  const res = await partnerApi.getInventory({ apiKey: null, query: { api_key: env.apiKeys.a } });
  expect(res.status).toBe(401);
});
