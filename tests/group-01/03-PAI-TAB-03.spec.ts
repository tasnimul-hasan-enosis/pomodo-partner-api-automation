import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('03-PAI-TAB-03'), async ({ freshApiTab }) => {
  // Step 1: Log in as the Tech User and open the API tab (freshApiTab fixture).

  // Step 2: Add City Hive.
  const panel = await freshApiTab.addPartner(env.partnerName);

  // Step 3: Read the Enabled/Disabled toggle; it is Off.
  expect(await panel.isEnabled()).toBe(false);

  // Step 4: Remove the partner again.
  await panel.remove(true);
});
