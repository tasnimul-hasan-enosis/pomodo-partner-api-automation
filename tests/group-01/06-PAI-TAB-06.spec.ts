import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('06-PAI-TAB-06'), async ({ freshApiTab }) => {
  // Step 1: Log in as the Tech User and open the API tab (freshApiTab fixture).

  // Step 2: Add City Hive.
  const panel = await freshApiTab.addPartner(env.partnerName);

  // Step 3: Click Remove Partner and choose Cancel; the panel is still shown.
  await panel.remove(false);
  await expect(panel.root).toBeVisible();

  // Step 4: Click Remove Partner again and confirm; the panel is removed.
  await panel.remove(true);
  await expect(panel.root).toBeHidden();
});
