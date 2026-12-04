import type { InventoryResponse } from '../../src/api/types';
import { env, requireValue } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('81-PAI-AUT-05'), async ({ partnerApi }) => {
  // SETUP (not a case step): the key is sent in hand-written headers, so an empty API_KEY_A must stop here.
  const key = requireValue('API_KEY_A', env.apiKeys.a);

  // Step 1: Send the GET request with the header written x-api-key (lower case); HTTP 200 with the wrapper.
  const lower = await partnerApi.getInventory<InventoryResponse>({ apiKey: null, headers: { 'x-api-key': key } });
  expect(lower.status).toBe(200);
  expect(lower.body.count).toBe(lower.body.products.length);

  // Step 2: Send it with the header written X-API-KEY and spaces before and after the key; HTTP 200 with the wrapper.
  const spaced = await partnerApi.getInventory<InventoryResponse>({ apiKey: null, headers: { 'X-API-KEY': `   ${key}   ` } });
  expect(spaced.status).toBe(200);
  expect(spaced.body.count).toBe(spaced.body.products.length);
});
