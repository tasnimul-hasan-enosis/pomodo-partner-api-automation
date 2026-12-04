import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Requirements, API keys: "Two partners at the same location get different keys, and turning one partner off never
// affects the other." Two temporary partners are used, so City Hive and API_KEY_A are not touched.
const first = 'QA Pair Partner One';
const second = 'QA Pair Partner Two';

test(tc('86-PAI-LIF-09'), async ({ techUi, tempPartners, partnerApi }) => {
  tempPartners.push(first, second); // removed after the test, also when it fails

  // Step 1: Log in as the Tech User, open Tech User Config Options and click the API tab.
  const apiTab = await techUi.openApiTab();
  await expect(apiTab.addPartnerButton).toBeVisible();

  // Step 2: Add QA Pair Partner One and QA Pair Partner Two; for each click API Status so it reads Enabled, select
  // Inventory and click Generate Key.
  const one = await apiTab.addPartner(first);
  await one.setEnabled(true);
  await one.setEndpoint('Inventory', true);
  await one.generateKey();
  const two = await apiTab.addPartner(second);
  await two.setEnabled(true);
  await two.setEndpoint('Inventory', true);
  await two.generateKey();

  // Step 3: Click Show in both panels; each shows a full key and the two keys differ.
  const keyOne = await one.revealKey();
  const keyTwo = await two.revealKey();
  expect(keyOne).not.toContain('•');
  expect(keyTwo).not.toContain('•');
  expect(keyOne).not.toBe(keyTwo);

  // Step 4: Send the GET request with each key; both answer HTTP 200.
  expect((await partnerApi.getInventory({ apiKey: keyOne })).status).toBe(200);
  expect((await partnerApi.getInventory({ apiKey: keyTwo })).status).toBe(200);

  // Step 5: Click API Status of QA Pair Partner One so it reads Disabled.
  await one.setEnabled(false);

  // Step 6: Send the GET request with each key; the key of Partner One answers 403, the key of Partner Two still 200.
  expect((await partnerApi.getInventory({ apiKey: keyOne })).status).toBe(403);
  expect((await partnerApi.getInventory({ apiKey: keyTwo })).status).toBe(200);

  // Step 7: Remove both partners; each panel is removed.
  await one.remove(true);
  await two.remove(true);
});
