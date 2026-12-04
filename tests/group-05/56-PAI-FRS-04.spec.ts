import type { InventoryResponse } from '../../src/api/types';
import { env, requireValue } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Needs COMMITTED_PRODUCT_ID in .env (PRE-2: product of retailer A with an open commitment). Commitments come from orders
// and cannot be typed in Inventory > Products, so the existing commitment is read. The productUi fixture restores Qty On Hand.
test(tc('56-PAI-FRS-04'), async ({ partnerApi, productUi }) => {
  // SETUP (not a case step): the prerequisite data of PRE-1/PRE-2 must be in .env; an empty value stops with an error naming it.
  requireValue('COMMITTED_PRODUCT_ID', env.products.committedId);

  // Step 1: In Inventory > Products set Qty On Hand of the QA committed product to 20 and note Qty Committed; both are saved.
  await productUi.open(env.products.committedId);
  await productUi.setQuantityOnHand(20);
  await productUi.open(env.products.committedId);
  expect(await productUi.quantityOnHand()).toBe(20);
  const committed = await productUi.quantityCommitted();
  expect(committed, 'Qty Committed of the QA committed product').toBeGreaterThan(0);

  // Step 2: Send the GET request with API_KEY_A; HTTP 200.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);

  // Step 3: Read quantity_on_hand and quantity_available; quantity_available equals quantity_on_hand minus Qty Committed.
  const product = res.body.products.find((p) => p.id === env.products.committedId);
  expect(product, 'committed product in the response').toBeDefined();
  expect(product?.quantity_on_hand).toBe(20);
  expect(product?.quantity_available).toBe(20 - committed);
});
