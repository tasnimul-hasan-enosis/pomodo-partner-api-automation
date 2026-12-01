import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Needs INACTIVE_PRODUCT_ID in .env (PRE-2).
test(tc('29-PAI-INV-01'), async ({ partnerApi }) => {
  test.skip(!env.products.inactiveId, 'INACTIVE_PRODUCT_ID is not set in .env');

  // Step 1: Send the GET request with API_KEY_A.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);

  // Step 2: Find the QA inactive product; it is present and active is false.
  const product = res.body.products.find((p) => p.id === env.products.inactiveId);
  expect(product, 'inactive product in the response').toBeDefined();
  expect(product?.active).toBe(false);
});
