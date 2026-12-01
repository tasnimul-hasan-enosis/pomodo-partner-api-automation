import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('24-PAI-TAX-01'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with API_KEY_A.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);

  // Step 2: Check every tax; type is percentage or flat, and a percentage amount is between 0 and 1 (0.06 = 6%).
  const taxes = res.body.products.flatMap((p) => p.taxes);
  const wrongType = taxes.filter((t) => t.type !== 'percentage' && t.type !== 'flat');
  const notFraction = taxes.filter((t) => t.type === 'percentage' && (t.amount < 0 || t.amount > 1));
  expect(wrongType).toEqual([]);
  expect(notFraction).toEqual([]);
});
