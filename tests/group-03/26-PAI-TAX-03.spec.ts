import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Blocked by Q-16 (unit of a flat tax). Needs at least one product with a flat tax (PRE-2).
test(tc('26-PAI-TAX-03'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with API_KEY_A.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);

  // Step 2: Find the taxes of type flat; each amount is a number in the unit confirmed in Q-16.
  const flatTaxes = res.body.products.flatMap((p) => p.taxes).filter((t) => t.type === 'flat');
  expect(flatTaxes.length, 'products with a flat tax').toBeGreaterThan(0);
  expect(flatTaxes.filter((t) => typeof t.amount !== 'number')).toEqual([]);
  // TODO(Q-16): assert the unit (dollars or cents) once it is confirmed.
});
