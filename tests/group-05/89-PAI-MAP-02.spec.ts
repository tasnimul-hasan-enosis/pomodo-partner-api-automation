import type { InventoryResponse } from '../../src/api/types';
import { env, requireValue } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { AccountingPage } from '../../src/pages/AccountingPage';
import { tc } from '../../src/testcases/tc';

// Requirements, data mapping: cost depends on the COGS type, either Inventories.WeightedAverageCost or
// RetailerProduct.LastCost; Q-10: the cost type follows the existing cost configuration. Read only: nothing is changed.
test(tc('89-PAI-MAP-02'), async ({ techPage, productUi, partnerApi }) => {
  // SETUP (not a case step): the prerequisite data of PRE-2 must be in .env; an empty value stops with an error naming it.
  const productId = requireValue('SHARED_PRODUCT_ID', env.products.sharedId);

  // Step 1: Log in as the Tech User and open Configuration > Accounting; read "Calculate COGS Using:".
  const accounting = new AccountingPage(techPage);
  await accounting.open();
  const method = await accounting.cogsMethod();
  expect(['Last Cost', 'Weighted Average Cost']).toContain(method);

  // Step 2: Open Inventory > Products > the QA shared product > Pricing; read Weighted Average Cost and Last Cost.
  // The two differ, so the check below can tell which one the API sends.
  await productUi.open(productId);
  const costs = await productUi.costs();
  expect(costs.weightedAverageCost, 'Weighted Average Cost and Last Cost of the product must differ').not.toBe(costs.lastCost);
  const expected = method === 'Last Cost' ? costs.lastCost : costs.weightedAverageCost;

  // Step 3: Send the GET request with API_KEY_A; the product's cost equals the cost of the configured method.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);
  const product = res.body.products.find((p) => p.id === productId);
  expect(product, 'QA shared product in the response').toBeDefined();
  expect(product?.cost, `cost follows "${method}"`).toBe(expected);
});
