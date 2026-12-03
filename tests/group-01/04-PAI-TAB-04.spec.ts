import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('04-PAI-TAB-04'), async ({ freshApiTab, techUi }) => {
  // Step 1: Log in as the Tech User and open Tech User Config Options > API (freshApiTab fixture).

  // Step 2: Add City Hive.
  const panel = await freshApiTab.addPartner(env.partnerName);

  // Step 3: Click API Status; it reads Enabled and "Successfully saved." shows (checked by setEnabled).
  await panel.setEnabled(true);
  await expect(panel.statusToggle).toHaveText('Enabled');

  // Step 4: Reload the page and open the API tab again; API Status still reads Enabled.
  await techUi.reloadApiTab();
  await expect(panel.statusToggle).toHaveText('Enabled');

  // Step 5: Click API Status again; it reads Disabled and "Successfully saved." shows.
  await panel.setEnabled(false);
  await expect(panel.statusToggle).toHaveText('Disabled');

  // Step 6: Remove the partner again.
  await panel.remove(true);
  await expect(panel.root).toBeHidden();
});
