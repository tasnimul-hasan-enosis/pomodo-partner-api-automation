import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('04-PAI-TAB-04'), async ({ freshApiTab, techUi }) => {
  // Step 1: Log in as the Tech User and open the API tab (freshApiTab fixture).

  // Step 2: Add City Hive.
  const panel = await freshApiTab.addPartner(env.partnerName);

  // Step 3: Switch the toggle on; the panel shows Enabled.
  await panel.setEnabled(true);

  // Step 4: Reload the page and open the API tab again; the panel still shows Enabled.
  await techUi.reload();
  await techUi.apiTab.open();
  expect(await freshApiTab.panel(env.partnerName).isEnabled()).toBe(true);

  // Step 5: Switch the toggle off; the panel shows Disabled.
  await freshApiTab.panel(env.partnerName).setEnabled(false);

  // Step 6: Remove the partner again.
  await freshApiTab.panel(env.partnerName).remove(true);
});
