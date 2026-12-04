import { errorSchema } from '../../src/api/inventory.schema';
import { schemaErrors } from '../../src/api/schema';
import { env, requireValue } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('82-PAI-AUT-06'), async ({ partnerApi }) => {
  // SETUP (not a case step): the variants are built from API_KEY_A, so an empty value must stop here.
  const key = requireValue('API_KEY_A', env.apiKeys.a);
  const swapped = key.replace(/[a-z]/gi, (c) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase()));
  expect(swapped, 'API_KEY_A has letters whose case can be swapped').not.toBe(key);

  // Step 1: Send the GET request with an empty X-Api-Key header; HTTP 401 with the error shape.
  const empty = await partnerApi.getInventory({ apiKey: null, headers: { 'X-Api-Key': '' } });
  expect(empty.status).toBe(401);
  expect(schemaErrors(empty.body, errorSchema)).toEqual([]);

  // Step 2: Send two keys in one header (API_KEY_A, invalid-key-0000000000); HTTP 401 with the error shape.
  const combined = await partnerApi.getInventory({ apiKey: null, headers: { 'X-Api-Key': `${key}, invalid-key-0000000000` } });
  expect(combined.status).toBe(401);
  expect(schemaErrors(combined.body, errorSchema)).toEqual([]);

  // Step 3: Send API_KEY_A with the case of every letter swapped; HTTP 401 with the error shape.
  const wrongCase = await partnerApi.getInventory({ apiKey: swapped });
  expect(wrongCase.status).toBe(401);
  expect(schemaErrors(wrongCase.body, errorSchema)).toEqual([]);

  // Step 4: Send Authorization: Bearer <API_KEY_A> and no X-Api-Key header; HTTP 401 with the error shape.
  const bearer = await partnerApi.getInventory({ apiKey: null, headers: { Authorization: `Bearer ${key}` } });
  expect(bearer.status).toBe(401);
  expect(schemaErrors(bearer.body, errorSchema)).toEqual([]);
});
