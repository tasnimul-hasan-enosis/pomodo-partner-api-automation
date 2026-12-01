import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('47-PAI-LIF-02'), async ({ freshPartner, partnerApi }) => {
  // Steps 1-2: Log in as the Tech User, open the API tab and add City Hive (freshPartner fixture).

  // Step 3: Enable the partner, generate a key and show it.
  await freshPartner.setEnabled(true);
  await freshPartner.generateKey();
  const oldKey = await freshPartner.revealKey();

  // Step 4: Click Regenerate and confirm, then show the new key; it differs from the old key.
  await freshPartner.regenerate(true);
  const newKey = await freshPartner.revealKey();
  expect(newKey).not.toBe(oldKey);

  // Step 5: Call the endpoint with the old key; HTTP 401.
  expect((await partnerApi.getInventory({ apiKey: oldKey })).status).toBe(401);

  // Step 6: Call the endpoint with the new key; HTTP 200.
  expect((await partnerApi.getInventory({ apiKey: newKey })).status).toBe(200);

  // Step 7: Remove the partner again.
  await freshPartner.remove(true);
});
