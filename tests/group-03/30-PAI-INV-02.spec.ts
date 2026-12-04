import type { InventoryResponse } from '../../src/api/types';
import { env, requireValue } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('30-PAI-INV-02'), async ({ partnerApi }) => {
  // SETUP (not a case step): the prerequisite data of PRE-2 must be in .env; an empty value stops with an error naming it.
  requireValue('NON_POSITIVE_QTY_PRODUCT_ID', env.products.nonPositiveQtyId);
  const portalQuantity = Number(requireValue('NON_POSITIVE_QTY', env.products.nonPositiveQty));
  expect(portalQuantity, 'NON_POSITIVE_QTY must be 0 or below').toBeLessThanOrEqual(0);

  // Step 1: Send the GET request with API_KEY_A.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);

  // Step 2: Find the QA product with quantity 0 or below; it is present and quantity_on_hand is exactly the portal's
  // Qty On Hand (not hidden, and a negative value not changed to 0).
  const product = res.body.products.find((p) => p.id === env.products.nonPositiveQtyId);
  expect(product, 'product with quantity 0 or below in the response').toBeDefined();
  expect(product?.quantity_on_hand).toBe(portalQuantity);
});
