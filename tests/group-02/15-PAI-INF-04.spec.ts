import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Needs an enabled City Hive partner with a key, prepared by a Tech User (PRE-0, PRE-1, TD-01).
test(tc('15-PAI-INF-04'), async ({ nonTechUi, nonTechPage }) => {
  // Step 1: Log in as the Non-Tech User and open Company Details > Web Info; API Info is shown.
  const apiInfo = await nonTechUi.openWebInfo();
  const panel = apiInfo.partner(env.partnerName);

  // Step 2: In the City Hive panel click Show; the full key is readable.
  const shownKey = await panel.revealKey();

  // Step 3: Click Copy ("API key copied to clipboard." is checked by copyKey) and read the clipboard; it equals the key.
  await panel.copyKey();
  const clipboard = await nonTechPage.evaluate(() => navigator.clipboard.readText());
  expect(clipboard).toBe(shownKey);
});
