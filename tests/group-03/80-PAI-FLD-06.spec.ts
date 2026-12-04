import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('80-PAI-FLD-06'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with API_KEY_A; HTTP 200 and a JSON body.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);
  expect(res.body.products.length, 'products in the response (an empty catalog would pass every check vacuously)').toBeGreaterThan(0);
  const products = res.body.products;

  // Step 2: Look for product ids that appear more than once; none.
  const ids = products.map((p) => p.id);
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);

  // Step 3: Look for products that list the same price_level_id or the same prices[].id twice; none.
  expect(products.filter((p) => new Set(p.prices.map((x) => x.price_level_id)).size !== p.prices.length).map((p) => p.id)).toEqual([]);
  expect(products.filter((p) => new Set(p.prices.map((x) => x.id)).size !== p.prices.length).map((p) => p.id)).toEqual([]);

  // Step 4: Look for products that list the same tax id twice; none.
  expect(products.filter((p) => new Set(p.taxes.map((t) => t.id)).size !== p.taxes.length).map((p) => p.id)).toEqual([]);
});
