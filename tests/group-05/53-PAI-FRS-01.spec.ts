import type { InventoryResponse } from '../../src/api/types';
import { env, requireValue } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Q-09: no response cache, so the change shows on the next pull. The productUi fixture restores the quantity afterwards.
test(tc('53-PAI-FRS-01'), async ({ partnerApi, productUi }) => {
  // SETUP (not a case step): the prerequisite data of PRE-1/PRE-2 must be in .env; an empty value stops with an error naming it.
  requireValue('SHARED_PRODUCT_ID', env.products.sharedId);

  // Step 1: Send the GET request with API_KEY_A and note quantity_on_hand of the QA shared product.
  const first = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(first.status).toBe(200);
  const product = first.body.products.find((p) => p.id === env.products.sharedId);
  expect(product, 'shared product in the response').toBeDefined();
  const newQuantity = (product?.quantity_on_hand ?? 0) + 7;

  // Step 2: In Inventory > Products > (product) > Basic Details change Qty On Hand; the new quantity is saved.
  await productUi.open(env.products.sharedId);
  await productUi.setQuantityOnHand(newQuantity);
  await productUi.open(env.products.sharedId);
  expect(await productUi.quantityOnHand()).toBe(newQuantity);

  // Step 3: Send the GET request again (next pull; no cache, Q-09); the new quantity is returned.
  await expect
    .poll(
      async () => {
        const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
        return res.body.products.find((p) => p.id === env.products.sharedId)?.quantity_on_hand;
      },
      { timeout: (env.cacheTtlSeconds + 5) * 1000 },
    )
    .toBe(newQuantity);
});
