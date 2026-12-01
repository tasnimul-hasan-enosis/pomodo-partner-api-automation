import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('05-PAI-TAB-05'), async ({ freshApiTab }) => {
  // Step 1: Log in as the Tech User and open the API tab (freshApiTab fixture).

  // Step 2: Add City Hive.
  const panel = await freshApiTab.addPartner(env.partnerName);

  // Step 3: Look at Enabled Endpoints; Inventory, Customers and Transactions are listed.
  await expect(panel.endpoint('Inventory')).toBeVisible();
  await expect(panel.endpoint('Customers')).toBeVisible();
  await expect(panel.endpoint('Transactions')).toBeVisible();

  // Step 4: The Inventory checkbox can be changed.
  await expect(panel.endpoint('Inventory')).toBeEnabled();

  // Step 5: Customers and Transactions are disabled and marked "coming soon".
  await expect(panel.endpoint('Customers')).toBeDisabled();
  await expect(panel.comingSoon('Customers')).toBeVisible();
  await expect(panel.endpoint('Transactions')).toBeDisabled();
  await expect(panel.comingSoon('Transactions')).toBeVisible();

  // Step 6: Remove the partner again.
  await panel.remove(true);
});
