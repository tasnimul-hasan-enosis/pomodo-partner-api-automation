import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('07-PAI-TAB-07'), async ({ freshApiTab, techUi }) => {
  // Step 1: Log in as the Tech User and open the API tab (freshApiTab fixture).

  // Step 2: Add City Hive.
  const panel = await freshApiTab.addPartner(env.partnerName);

  // Step 3: Locate Inventory under Enabled Endpoints.
  await expect(panel.endpoint('Inventory')).toBeVisible();

  // Step 4: Select Inventory.
  await panel.endpoint('Inventory').check();
  await expect(panel.endpoint('Inventory')).toBeChecked();

  // Step 5: Reload the page and open the API tab; Inventory remains selected.
  await techUi.reload();
  await techUi.apiTab.open();
  await expect(freshApiTab.panel(env.partnerName).endpoint('Inventory')).toBeChecked();

  // Step 6: Remove the partner again.
  await freshApiTab.panel(env.partnerName).remove(true);
});
