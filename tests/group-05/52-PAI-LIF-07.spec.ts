import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('52-PAI-LIF-07'), async ({ freshPartner, partnerApi, techUi }) => {
  // Steps 1-2: Log in as the Tech User, open the API tab and add City Hive (freshPartner fixture).

  // Step 3: Enable the partner, generate a key and show it.
  await freshPartner.setEnabled(true);
  await freshPartner.generateKey();
  const key = await freshPartner.revealKey();

  // Step 4: Read Last Used in the key table; it reads Never.
  await expect(await freshPartner.lastUsed()).toHaveText('Never');

  // Step 5: Call the endpoint with the key; HTTP 200.
  expect((await partnerApi.getInventory({ apiKey: key })).status).toBe(200);

  // Step 6: Reload, open the API tab and read Last Used; it now shows a recent date and time.
  await techUi.reloadApiTab();
  await expect(await freshPartner.lastUsed()).toHaveText(/\d{2}\/\d{2}\/\d{4} \d{1,2}:\d{2}:\d{2} [ap]m/);

  // Step 7: Remove the partner again.
  await freshPartner.remove(true);
});
