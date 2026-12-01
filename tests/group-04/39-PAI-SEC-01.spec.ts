import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

const SENSITIVE = /customer|payment|card|employee|e-?mail|phone|password/i;

test(tc('39-PAI-SEC-01'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with API_KEY_A.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);

  // Step 2: Scan the property names of products, taxes and prices; none relates to customers, payment, employees or logins.
  const products = res.body.products;
  const names = [
    ...products.flatMap((p) => Object.keys(p)),
    ...products.flatMap((p) => p.taxes).flatMap((t) => Object.keys(t)),
    ...products.flatMap((p) => p.prices).flatMap((x) => Object.keys(x)),
  ];
  expect(names.filter((name) => SENSITIVE.test(name))).toEqual([]);
});
