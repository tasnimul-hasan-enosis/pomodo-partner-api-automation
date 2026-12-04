import type { InventoryResponse } from '../../src/api/types';
import { env, requireValue } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Q-09: no response cache, so each change shows on the next pull. Inventory > Buy Down/Price Changes (activated on QA
// retailer A on 2026-12-04) has no start/end date fields: Create Buy Down starts the sale at once and Remove Buy Down ends
// it. "Exempt all Price Levels from Buy Downs" is on by default, so only the Base Price level carries the sale price.
// The buyDownUi fixture removes a buy down the test leaves active, so retailer A's product is restored also on failure.
test(tc('55-PAI-FRS-03'), async ({ partnerApi, buyDownUi }) => {
  // SETUP (not a case step): the prerequisite data of PRE-1/PRE-2 must be in .env; an empty value stops with an error naming it.
  requireValue('SHARED_PRODUCT_ID', env.products.sharedId);
  test.setTimeout(180_000);
  const timeout = (env.cacheTtlSeconds + 5) * 1000;

  // Step 1: Note the Base Price of the QA shared product, then start a sale in Inventory > Buy Down/Price Changes
  // (Create Buy Down); the sale is saved and the grid shows the sale and the saved regular price.
  const first = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(first.status).toBe(200);
  const product = first.body.products.find((p) => p.id === env.products.sharedId);
  const regular = product?.prices.find((p) => p.price_level === 'Base Price');
  expect(regular, 'Base Price level of the shared product').toBeDefined();
  const itemCode = product?.item_code ?? '';
  const regularPrice = regular?.price ?? 0;
  const salePrice = Math.round(Math.max(0.01, regularPrice - 1.25) * 100) / 100;
  const otherLevels = product?.prices.filter((p) => p.price_level_id !== regular?.price_level_id).map((p) => [p.price_level_id, p.price]);

  await buyDownUi.createBuyDown(itemCode, salePrice, 'QA 55-PAI-FRS-03');
  await buyDownUi.search(itemCode);
  expect(await buyDownUi.cellText(itemCode, 'Buy Down Name')).toBe('QA 55-PAI-FRS-03');
  expect(await buyDownUi.cellText(itemCode, 'Current Base Price')).toBe(`$${salePrice.toFixed(2)}`);
  expect(await buyDownUi.cellText(itemCode, 'Saved Base Price')).toBe(`$${regularPrice.toFixed(2)}`);

  // Step 2: Send the GET request during the sale; the sale price is returned (the other price levels are unchanged).
  await expect
    .poll(
      async () => {
        const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
        return res.body.products.find((p) => p.id === env.products.sharedId)?.prices.find((p) => p.price_level === 'Base Price')?.price;
      },
      { timeout },
    )
    .toBe(salePrice);
  const during = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  const duringProduct = during.body.products.find((p) => p.id === env.products.sharedId);
  expect(duringProduct?.prices.filter((p) => p.price_level_id !== regular?.price_level_id).map((p) => [p.price_level_id, p.price])).toEqual(
    otherLevels,
  );

  // Step 3: End the sale (Remove Buy Down) and send the request again; the regular price is returned.
  await buyDownUi.removeBuyDown(itemCode);
  await expect
    .poll(
      async () => {
        const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
        return res.body.products.find((p) => p.id === env.products.sharedId)?.prices.find((p) => p.price_level === 'Base Price')?.price;
      },
      { timeout },
    )
    .toBe(regularPrice);
});
