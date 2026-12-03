import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('48-PAI-LIF-03'), async ({ freshPartner, partnerApi }) => {
  // Steps 1-2: Log in as the Tech User, open the API tab and add City Hive (freshPartner fixture).

  // Step 3: Enable the partner, generate a key and show it.
  await freshPartner.setEnabled(true);
  await freshPartner.generateKey();
  const key = await freshPartner.revealKey();

  // Step 4: Click Revoke and confirm; the key is removed from the panel.
  await freshPartner.revoke(true);
  await expect(freshPartner.keyValue).toBeHidden();
  await expect(freshPartner.noKeyMessage).toBeVisible();

  // Step 5: Call the endpoint with the revoked key; HTTP 401.
  expect((await partnerApi.getInventory({ apiKey: key })).status).toBe(401);

  // Step 6: Remove the partner again.
  await freshPartner.remove(true);
});
