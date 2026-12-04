import type { InventoryResponse } from '../../src/api/types';
import { env, requireValue } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Requirements, data mapping: description = Product.Name (Item Description), extended_description = Product.Description,
// department = Department.Name, category = Category.Name, package_size = PackageType.Name, item_code = Product.ItemCode.
// Read only: nothing is changed in the portal.
test(tc('88-PAI-MAP-01'), async ({ productUi, partnerApi }) => {
  // SETUP (not a case step): the prerequisite data of PRE-2 must be in .env; an empty value stops with an error naming it.
  const productId = requireValue('SHARED_PRODUCT_ID', env.products.sharedId);

  // Step 1: Log in as the Tech User and open Inventory > Products > the QA shared product; read Item Code, Item
  // Description, Extended Description, Department and Category (Basic Details) and the package type in the page title.
  await productUi.open(productId);
  const portal = await productUi.descriptiveFields();
  expect(portal.description, 'Item Description is shown').not.toBe('');
  expect(portal.department, 'a Department is selected').not.toBe('Choose Department');
  expect(portal.category, 'a Category is selected').not.toBe('Choose Category');
  expect(portal.packageType, 'a package type is shown').not.toBe('');

  // Step 2: Send the GET request with API_KEY_A; HTTP 200 with the product.
  const res = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a });
  expect(res.status).toBe(200);
  const product = res.body.products.find((p) => p.id === productId);
  expect(product, 'QA shared product in the response').toBeDefined();

  // Step 3: Compare the values; each API field equals the portal value exactly.
  expect({
    item_code: product?.item_code,
    description: product?.description,
    extended_description: product?.extended_description ?? '',
    department: product?.department,
    category: product?.category,
    package_size: product?.package_size,
  }).toEqual({
    item_code: portal.itemCode,
    description: portal.description,
    extended_description: portal.extendedDescription,
    department: portal.department,
    category: portal.category,
    package_size: portal.packageType,
  });
});
