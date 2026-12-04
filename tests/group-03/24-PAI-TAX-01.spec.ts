import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('24-PAI-TAX-01'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with API_KEY_A.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);

  // Step 2: Check every tax; type is percentage or flat, at least one tax is a percentage, and every percentage amount
  // is a finite number between 0 and 1 (0.06 = 6%). The lists show the products that break a rule.
  const taxes = res.body.products.flatMap((p) => p.taxes.map((t) => ({ product: p.id, ...t })));
  const percentage = taxes.filter((t) => t.type === 'percentage');
  expect(percentage.length, 'percentage taxes in the response (PA Tax Group on QA retailer A)').toBeGreaterThan(0);
  expect(taxes.filter((t) => t.type !== 'percentage' && t.type !== 'flat').map((t) => t.product)).toEqual([]);
  const notFraction = percentage.filter((t) => typeof t.amount !== 'number' || !Number.isFinite(t.amount) || t.amount < 0 || t.amount > 1);
  expect(notFraction.map((t) => t.product)).toEqual([]);
});
