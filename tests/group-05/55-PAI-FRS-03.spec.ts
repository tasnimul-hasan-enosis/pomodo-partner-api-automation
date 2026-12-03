import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Q-09: no response cache. How a sale appears in the response is not documented yet:
// this spec assumes the sale price replaces the price of the first price level. TODO: confirm.
test(tc('55-PAI-FRS-03'), async ({ partnerApi, testData }) => {
  // Test data, not an application result: a sale with a start and end time can only be scheduled in Inventory >
  // Buy Down/Price Changes, which answers "This module is not activated" on QA retailer A (checked 2026-12-03).
  // Remove this line once the module is activated and testData.scheduleSale drives it.
  test.skip(true, 'Sale scheduling unavailable: Buy Down/Price Changes module is not activated on QA retailer A');
  test.setTimeout(180_000);
  const timeout = (env.cacheTtlSeconds + 5) * 1000;

  // Step 1: Note the regular price, then schedule a sale price that ends in about one minute.
  const first = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  const regular = first.body.products.find((p) => p.id === env.products.sharedId)?.prices[0];
  expect(regular, 'a price level of the shared product').toBeDefined();
  const salePrice = Math.max(0.01, (regular?.price ?? 1) - 1);
  await testData.scheduleSale(env.products.sharedId, salePrice, new Date(), new Date(Date.now() + 60_000));

  // Step 2: Call the endpoint during the sale; the sale price is returned.
  await expect
    .poll(
      async () => {
        const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
        return res.body.products.find((p) => p.id === env.products.sharedId)?.prices[0]?.price;
      },
      { timeout },
    )
    .toBe(salePrice);

  // Step 3: Wait until the sale ends and call the endpoint again; the regular price is returned.
  await expect
    .poll(
      async () => {
        const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
        return res.body.products.find((p) => p.id === env.products.sharedId)?.prices[0]?.price;
      },
      { timeout: timeout + 90_000 },
    )
    .toBe(regular?.price);
});
