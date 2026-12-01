import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('63-PAI-PRC-03'), async ({ partnerApi }) => {
  test.skip(
    !env.apiKeys.locationB ||
      !env.products.sharedId ||
      !env.products.locationPriceLevelId ||
      !env.products.locationAPrice ||
      !env.products.locationBPrice,
    'API_KEY_LOCATION_B, SHARED_PRODUCT_ID, LOCATION_PRICE_LEVEL_ID, LOCATION_A_PRICE and LOCATION_B_PRICE must be set in .env',
  );

  // Step 1: Pull the inventory for locations A and B using their respective keys.
  const [locationA, locationB] = await Promise.all([
    partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a }),
    partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.locationB }),
  ]);
  expect(locationA.status).toBe(200);
  expect(locationB.status).toBe(200);

  // Step 2: Compare the controlled price level of the shared product in both locations.
  const priceLevelId = Number(env.products.locationPriceLevelId);
  const locationAProduct = locationA.body.products.find((product) => product.id === env.products.sharedId);
  const locationBProduct = locationB.body.products.find((product) => product.id === env.products.sharedId);
  const locationAPrice = locationAProduct?.prices.find((price) => price.price_level_id === priceLevelId)?.price;
  const locationBPrice = locationBProduct?.prices.find((price) => price.price_level_id === priceLevelId)?.price;
  expect(locationAPrice).toBe(Number(env.products.locationAPrice));
  expect(locationBPrice).toBe(Number(env.products.locationBPrice));
  expect(locationAPrice).not.toBe(locationBPrice);
});
