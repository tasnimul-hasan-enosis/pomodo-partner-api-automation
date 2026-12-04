import type { InventoryResponse } from '../../src/api/types';
import { env, requireValue } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Q-09: no response cache, so the change shows on the next pull. The productUi fixture restores the price afterwards.
test(tc('54-PAI-FRS-02'), async ({ partnerApi, productUi }) => {
  // SETUP (not a case step): the prerequisite data of PRE-1/PRE-2 must be in .env; an empty value stops with an error naming it.
  requireValue('SHARED_PRODUCT_ID', env.products.sharedId);

  // Step 1: Send the GET request with API_KEY_A and note the price of one price level of the QA shared product.
  // The Base Price has no price level dialog in the UI, so a named price level is used.
  const first = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(first.status).toBe(200);
  const price = first.body.products.find((p) => p.id === env.products.sharedId)?.prices.find((p) => p.price_level !== 'Base Price');
  expect(price, 'a price level of the shared product').toBeDefined();
  const newPrice = (price?.price ?? 0) + 1;

  // Step 2: In Inventory > Products > (product) > Pricing change that price level price; the new price is saved.
  await productUi.open(env.products.sharedId);
  await productUi.setPriceLevelPrice(price?.price_level_id ?? 0, newPrice, price?.price ?? 0);

  // Step 3: Send the GET request again (next pull; no cache, Q-09); the new price is returned for that price_level_id.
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
