import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Needs a Non-Tech User for the same retailer as the Tech User (PRE-0).
test(tc('51-PAI-LIF-06'), async ({ freshPartner, nonTechUi, partnerApi }) => {
  // Steps 1-2: Log in as the Tech User, open the API tab and add City Hive (freshPartner fixture).

  // Step 3: Enable the partner, generate a key and show it.
  await freshPartner.setEnabled(true);
  await freshPartner.generateKey();
  const techKey = await freshPartner.revealKey();

  // Step 4: As the Non-Tech User open Company Details > Web Info > API Info and click Show.
  const apiInfo = await nonTechUi.openWebInfo();
  await apiInfo.showButton(env.partnerName).click();
  const nonTechKey = await apiInfo.keyField(env.partnerName).inputValue();

  // Step 5: Compare both keys; they are identical.
  expect(nonTechKey).toBe(techKey);

  // Step 6: Call the endpoint with the Non-Tech User's key; HTTP 200.
  expect((await partnerApi.getInventory({ apiKey: nonTechKey })).status).toBe(200);

  // Step 7: Remove the partner again.
  await freshPartner.remove(true);
});
