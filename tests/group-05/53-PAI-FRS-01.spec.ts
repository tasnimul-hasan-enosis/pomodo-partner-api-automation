import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Blocked by Q-09 (cache time) and TD-01 (how test data is created).
test(tc('53-PAI-FRS-01'), async ({ partnerApi, testData }) => {
  // Step 1: Call the endpoint with API_KEY_A and note the quantity of the shared product.
  const first = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(first.status).toBe(200);
  const product = first.body.products.find((p) => p.id === env.products.sharedId);
  expect(product, 'shared product in the response').toBeDefined();
  const newQuantity = (product?.quantity_on_hand ?? 0) + 7;

  // Step 2: In the application change the quantity on hand of that product.
  await testData.setProductQuantity(env.products.sharedId, newQuantity);

  // Step 3: Call the endpoint again (allowing the cache time from Q-09); the new quantity is returned.
  await expect
    .poll(
      async () => {
        const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
        return res.body.products.find((p) => p.id === env.products.sharedId)?.quantity_on_hand;
      },
      { timeout: (env.cacheTtlSeconds + 5) * 1000 },
    )
    .toBe(newQuantity);
});
