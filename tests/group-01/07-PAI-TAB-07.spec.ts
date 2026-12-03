import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('07-PAI-TAB-07'), async ({ freshApiTab, techUi }) => {
  // Step 1: Log in as the Tech User and open Tech User Config Options > API (freshApiTab fixture).

  // Step 2: Add City Hive.
  const panel = await freshApiTab.addPartner(env.partnerName);

  // Step 3: Locate Inventory under Enabled Endpoints; it is shown and selected (the default for a new partner).
  await expect(panel.endpoint('Inventory')).toBeVisible();
  expect(await panel.isEndpointSelected('Inventory')).toBe(true);

  // Step 4: Click Inventory; it is cleared and "Successfully saved." shows (checked by setEndpoint).
  await panel.setEndpoint('Inventory', false);
  await expect.poll(() => panel.isEndpointSelected('Inventory')).toBe(false);

  // Step 5: Reload the page and open the API tab; Inventory remains cleared.
  await techUi.reloadApiTab();
  await expect(panel.endpoint('Inventory')).toBeVisible();
  await expect.poll(() => panel.isEndpointSelected('Inventory')).toBe(false);

  // Step 6: Click Inventory again; it is selected and "Successfully saved." shows (checked by setEndpoint).
  await panel.setEndpoint('Inventory', true);
  await expect.poll(() => panel.isEndpointSelected('Inventory')).toBe(true);

  // Step 7: Reload the page and open the API tab; Inventory remains selected.
  await techUi.reloadApiTab();
  await expect.poll(() => panel.isEndpointSelected('Inventory')).toBe(true);

  // Step 8: Remove the partner again.
  await panel.remove(true);
  await expect(panel.root).toBeHidden();
});
