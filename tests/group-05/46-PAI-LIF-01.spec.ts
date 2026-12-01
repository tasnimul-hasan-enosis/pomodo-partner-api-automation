import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('46-PAI-LIF-01'), async ({ freshPartner, partnerApi }) => {
  // Steps 1-2: Log in as the Tech User, open the API tab and add City Hive (freshPartner fixture).

  // Step 3: Switch the toggle on, click Generate Key, then Show.
  await freshPartner.setEnabled(true);
  await freshPartner.generateKey();
  const key = await freshPartner.revealKey();

  // Step 4: Call the inventory endpoint with the shown key; HTTP 200 with count and products.
  const res = await partnerApi.getInventory({ apiKey: key });
  expect(res.status).toBe(200);
  expect(typeof res.body.count).toBe('number');
  expect(Array.isArray(res.body.products)).toBe(true);

  // Step 5: Remove the partner again.
  await freshPartner.remove(true);
});
