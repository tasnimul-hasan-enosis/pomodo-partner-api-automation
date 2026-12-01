import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Blocked by Q-09 (cache time) and TD-01 (how test data is created).
test(tc('54-PAI-FRS-02'), async ({ partnerApi, testData }) => {
  // Step 1: Call the endpoint with API_KEY_A and note the price of one price level of the shared product.
  const first = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(first.status).toBe(200);
  const price = first.body.products.find((p) => p.id === env.products.sharedId)?.prices[0];
  expect(price, 'a price level of the shared product').toBeDefined();
  const newPrice = (price?.price ?? 0) + 1;

  // Step 2: In the application change that price level price.
  await testData.setProductPrice(env.products.sharedId, price?.price_level_id ?? 0, newPrice);

  // Step 3: Call the endpoint again (allowing the cache time from Q-09); the new price is returned.
  await expect
    .poll(
      async () => {
        const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
        const product = res.body.products.find((p) => p.id === env.products.sharedId);
        return product?.prices.find((p) => p.price_level_id === price?.price_level_id)?.price;
      },
      { timeout: (env.cacheTtlSeconds + 5) * 1000 },
    )
    .toBe(newPrice);
});
