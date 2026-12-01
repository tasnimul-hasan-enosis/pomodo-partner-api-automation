import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Blocked by TD-01 (how test data is created).
test(tc('56-PAI-FRS-04'), async ({ partnerApi, testData }) => {
  const committed = 5;

  // Step 1: In the application set the quantity on hand to 20 and create a commitment of 5.
  await testData.setProductQuantity(env.products.sharedId, 20);
  await testData.setCommittedQuantity(env.products.sharedId, committed);

  // Step 2: Call the endpoint with API_KEY_A; HTTP 200.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);

  // Step 3: quantity_available equals quantity_on_hand minus the commitment.
  const product = res.body.products.find((p) => p.id === env.products.sharedId);
  expect(product, 'shared product in the response').toBeDefined();
  expect(product?.quantity_available).toBe((product?.quantity_on_hand ?? 0) - committed);
});
