import type { InventoryResponse } from '../../src/api/types';
import { env, requireValue } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Needs FLAT_TAX_PRODUCT_ID in .env (PRE-2: product of retailer A in "QA Flat Tax Group", whose only tax is the flat "QA Flat Tax").
// The flat-tax unit is not specified (Q-03), so only the type and a numeric amount are checked.
test(tc('26-PAI-TAX-03'), async ({ partnerApi }) => {
  // SETUP (not a case step): the prerequisite data of PRE-1/PRE-2 must be in .env; an empty value stops with an error naming it.
  requireValue('FLAT_TAX_PRODUCT_ID', env.products.flatTaxId);

  // Step 1: Send the GET request with API_KEY_A.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);

  // Step 2: Find the QA product with a flat tax; its tax has type flat and a numeric amount.
  const product = res.body.products.find((p) => p.id === env.products.flatTaxId);
  expect(product, 'flat-tax product in the response').toBeDefined();
  const flatTaxes = (product?.taxes ?? []).filter((t) => t.type === 'flat');
  expect(flatTaxes.length, 'flat taxes of the product').toBeGreaterThan(0);
  expect(flatTaxes.filter((t) => typeof t.amount !== 'number')).toEqual([]);
});
