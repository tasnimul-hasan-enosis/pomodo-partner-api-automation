import type { InventoryResponse } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('79-PAI-RSP-05'), async ({ partnerApi }) => {
  // Step 1: Send the GET request with Accept: */*; HTTP 200, application/json and the {count, products} wrapper.
  const any = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a, headers: { Accept: '*/*' } });
  expect(any.status).toBe(200);
  expect(any.headers['content-type']).toContain('application/json');
  expect(any.body.count).toBe(any.body.products.length);

  // Step 2: Send the GET request with Accept: text/plain; HTTP 200, application/json and the {count, products} wrapper.
  const text = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a, headers: { Accept: 'text/plain' } });
  expect(text.status).toBe(200);
  expect(text.headers['content-type']).toContain('application/json');
  expect(text.body.count).toBe(text.body.products.length);

  // Step 3: Send the GET request with Accept: application/xml; HTTP 200, application/json and the {count, products} wrapper.
  const xml = await partnerApi.getInventory<InventoryResponse>({ apiKey: env.apiKeys.a, headers: { Accept: 'application/xml' } });
  expect(xml.status).toBe(200);
  expect(xml.headers['content-type']).toContain('application/json');
  expect(xml.body.count).toBe(xml.body.products.length);
});
