import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('02-PAI-TAB-02'), async ({ freshApiTab }) => {
  // Step 1: Log in as the Tech User and open Tech User Config > API tab (done by the freshApiTab fixture).

  // Step 2: Open the partner dropdown; City Hive is listed.
  expect(await freshApiTab.partnerOptions()).toContain(env.partnerName);

  // Step 3: Select City Hive and click Add Partner; a City Hive panel appears.
  const panel = await freshApiTab.addPartner(env.partnerName);
  await expect(panel.root).toBeVisible();

  // Step 4: Remove the partner again (restores the starting state).
  await panel.remove(true);
  await expect(panel.root).toBeHidden();
});
