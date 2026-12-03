import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('49-PAI-LIF-04'), async ({ freshPartner, partnerApi }) => {
  // Steps 1-2: Log in as the Tech User, open the API tab and add City Hive (freshPartner fixture).

  // Step 3: Click API Status so it reads Enabled, click Generate Key, then Show.
  await freshPartner.setEnabled(true);
  await freshPartner.generateKey();
  const key = await freshPartner.revealKey();

  // Step 4: Call the endpoint with the key; HTTP 200.
  expect((await partnerApi.getInventory({ apiKey: key })).status).toBe(200);

  // Step 5: Click API Status so it reads Disabled.
  await freshPartner.setEnabled(false);

  // Step 6: Call the endpoint with the key; HTTP 403.
  expect((await partnerApi.getInventory({ apiKey: key })).status).toBe(403);

  // Step 7: Click API Status so it reads Enabled.
  await freshPartner.setEnabled(true);

  // Step 8: Call the endpoint with the key; HTTP 200.
  expect((await partnerApi.getInventory({ apiKey: key })).status).toBe(200);

  // Step 9: Remove the partner again.
  await freshPartner.remove(true);
});
