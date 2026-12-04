import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Multi-location QA retailer (master account TECH_SUPPORT_MASTER): locations A and B share their products (same id), while
// each location keeps its own price record per price level. Keys: scripts/provision-test-keys.ts locations.
test(tc('63-PAI-PRC-03'), async ({ partnerApi }) => {
  test.skip(
    !env.apiKeys.locationA ||
      !env.apiKeys.locationB ||
      !env.products.locationSharedId ||
      !env.products.locationPriceLevelId ||
      !env.products.locationAPrice ||
      !env.products.locationBPrice,
    'API_KEY_LOCATION_A, API_KEY_LOCATION_B, LOCATION_SHARED_PRODUCT_ID, LOCATION_PRICE_LEVEL_ID, LOCATION_A_PRICE and LOCATION_B_PRICE must be set in .env',
  );

  // Step 1: Send the inventory request with API_KEY_LOCATION_A, then with API_KEY_LOCATION_B; both are HTTP 200 with the shared product.
  const locationA = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.locationA });
  const locationB = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.locationB });
  expect(locationA.status).toBe(200);
  expect(locationB.status).toBe(200);
  const locationAProduct = locationA.body.products.find((product) => product.id === env.products.locationSharedId);
  const locationBProduct = locationB.body.products.find((product) => product.id === env.products.locationSharedId);
  expect(locationAProduct, 'shared product at location A').toBeDefined();
  expect(locationBProduct, 'shared product at location B').toBeDefined();

  // Step 2: Read the configured price level of the shared product in each response; each location returns its own
  // configured value and its own price record, and the values differ.
  const priceLevelId = Number(env.products.locationPriceLevelId);
  const locationAPrice = locationAProduct?.prices.find((price) => price.price_level_id === priceLevelId);
  const locationBPrice = locationBProduct?.prices.find((price) => price.price_level_id === priceLevelId);
  expect(locationAPrice?.price).toBe(Number(env.products.locationAPrice));
  expect(locationBPrice?.price).toBe(Number(env.products.locationBPrice));
  expect(locationAPrice?.price).not.toBe(locationBPrice?.price);
  expect(locationAPrice?.id).toBeTruthy();
  expect(locationAPrice?.id).not.toBe(locationBPrice?.id);
});
