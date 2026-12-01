import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('31-PAI-AUT-01'), async ({ partnerApi }) => {
  // Step 1: Send GET /api/v1/partners/inventory without the X-Api-Key header; HTTP 401.
  const res = await partnerApi.getInventory({ apiKey: null });
  expect(res.status).toBe(401);
});
