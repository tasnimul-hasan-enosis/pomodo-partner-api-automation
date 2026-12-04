import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('27-PAI-PRC-01'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with API_KEY_A.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);
  expect(res.body.products.length, 'products in the response (an empty catalog would pass every check vacuously)').toBeGreaterThan(0);

  // Step 2: Check the prices of every product; each has a string id, a numeric price_level_id, a price_level name and a
  // numeric price, and price_level_id is unique inside a product.
  const prices = res.body.products.flatMap((p) => p.prices);
  expect(prices.length, 'prices in the response').toBeGreaterThan(0);
  const badPrices = prices.filter(
    (x) =>
      typeof x.id !== 'string' || typeof x.price_level_id !== 'number' || typeof x.price_level !== 'string' || typeof x.price !== 'number',
  );
  expect(badPrices).toEqual([]);
  const repeatedLevels = res.body.products.filter((p) => new Set(p.prices.map((x) => x.price_level_id)).size !== p.prices.length);
  expect(repeatedLevels.map((p) => p.id)).toEqual([]);
});
