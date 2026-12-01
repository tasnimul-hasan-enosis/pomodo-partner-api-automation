import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('49-PAI-LIF-04'), async ({ freshPartner, partnerApi }) => {
  // Steps 1-2: Log in as the Tech User, open the API tab and add City Hive (freshPartner fixture).

  // Step 3: Generate a key, show it and switch the toggle on.
  await freshPartner.generateKey();
  const key = await freshPartner.revealKey();
  await freshPartner.setEnabled(true);

  // Step 4: Call the endpoint; HTTP 200.
  expect((await partnerApi.getInventory({ apiKey: key })).status).toBe(200);

  // Step 5: Switch the toggle off, then call the endpoint; HTTP 403.
  await freshPartner.setEnabled(false);
  expect((await partnerApi.getInventory({ apiKey: key })).status).toBe(403);

  // Step 6: Switch the toggle on again, then call the endpoint; HTTP 200.
  await freshPartner.setEnabled(true);
  expect((await partnerApi.getInventory({ apiKey: key })).status).toBe(200);

  // Step 7: Remove the partner again.
  await freshPartner.remove(true);
});
