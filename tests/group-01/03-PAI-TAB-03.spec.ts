import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('03-PAI-TAB-03'), async ({ freshApiTab }) => {
  // Step 1: Log in as the Tech User and open Tech User Config Options > API (freshApiTab fixture).

  // Step 2: Add City Hive.
  const panel = await freshApiTab.addPartner(env.partnerName);
  await expect(panel.root).toBeVisible();

  // Step 3: Read the API Status button; it reads Disabled.
  await expect(panel.statusToggle).toHaveText('Disabled');

  // Step 4: Remove the partner again.
  await panel.remove(true);
  await expect(panel.root).toBeHidden();
});
