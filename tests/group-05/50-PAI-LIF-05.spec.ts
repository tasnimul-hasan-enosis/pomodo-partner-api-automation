import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('50-PAI-LIF-05'), async ({ freshPartner, partnerApi }) => {
  // Steps 1-2: Log in as the Tech User, open the API tab and add City Hive (freshPartner fixture).

  // Step 3: Enable the partner, generate a key and show it.
  await freshPartner.setEnabled(true);
  await freshPartner.generateKey();
  const key = await freshPartner.revealKey();

  // Step 4: Click Remove Partner and confirm; the panel is removed.
  await freshPartner.remove(true);
  await expect(freshPartner.root).toBeHidden();

  // Step 5: Call the endpoint with the removed partner's key; HTTP 401.
  expect((await partnerApi.getInventory({ apiKey: key })).status).toBe(401);
});
