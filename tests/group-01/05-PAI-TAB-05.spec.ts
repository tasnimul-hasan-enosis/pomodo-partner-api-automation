import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('05-PAI-TAB-05'), async ({ freshApiTab }) => {
  // Step 1: Log in as the Tech User and open Tech User Config Options > API (freshApiTab fixture).

  // Step 2: Add City Hive.
  const panel = await freshApiTab.addPartner(env.partnerName);

  // Step 3: Enabled Endpoints lists Inventory, Customers (Coming soon) and Transactions (Coming soon).
  await expect(panel.endpoint('Inventory')).toBeVisible();
  await expect(panel.comingSoon('Customers')).toBeVisible();
  await expect(panel.comingSoon('Transactions')).toBeVisible();

  // Step 4: The Inventory button is enabled.
  await expect(panel.endpoint('Inventory')).toBeEnabled();

  // Step 5: Customers (Coming soon) and Transactions (Coming soon) are disabled.
  await expect(panel.comingSoon('Customers')).toBeDisabled();
  await expect(panel.comingSoon('Transactions')).toBeDisabled();

  // Step 6: Remove the partner again.
  await panel.remove(true);
  await expect(panel.root).toBeHidden();
});
