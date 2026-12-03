import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('32-PAI-AUT-02'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with header X-Api-Key: invalid-key-0000000000; HTTP 401 (Q-15: an invalid key is a 401, not a 403).
  const res = await partnerApi.getInventory({ apiKey: 'invalid-key-0000000000' });
  expect(res.status).toBe(401);
});
