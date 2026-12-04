import { env, requireValue } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

/** Dedicated partner of PRE-1 whose key is API_KEY_PARTNER_DISABLED. */
const partner = 'Partner Disabled QA';

test(tc('85-PAI-LIF-08'), async ({ techUi, partnerApi }) => {
  // SETUP (not a case step): the dedicated key of PRE-1 must be in .env.
  const key = requireValue('API_KEY_PARTNER_DISABLED', env.apiKeys.partnerDisabled);

  // Step 1: Log in as the Tech User and open the API tab; Partner Disabled QA is listed, Disabled, with a key.
  let apiTab = await techUi.openApiTab();
  const panel = apiTab.panel(partner);
  await expect(panel.root).toBeVisible();
  expect(await panel.isEnabled()).toBe(false);
  await expect(panel.noKeyMessage).toBeHidden();

  // Step 2: Read Last Used of Partner Disabled QA; Never or a date and time.
  const before = (await (await panel.lastUsed()).textContent())?.trim() ?? '';
  expect(before).toMatch(/^(Never|\d{2}\/\d{2}\/\d{4} \d{1,2}:\d{2}:\d{2} [ap]m)$/i);

  // Step 3: Send the GET request with API_KEY_PARTNER_DISABLED; HTTP 403.
  expect((await partnerApi.getInventory({ apiKey: key })).status).toBe(403);

  // Step 4: Reload, open the API tab and read Last Used again; the same as in step 2.
  apiTab = await techUi.reloadApiTab();
  await expect(await apiTab.panel(partner).lastUsed()).toHaveText(before);
});
