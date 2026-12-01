import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Needs an enabled City Hive partner with a key, prepared by a Tech User (PRE-0, PRE-1, TD-01).
test(tc('15-PAI-INF-04'), async ({ nonTechUi, nonTechPage }) => {
  // Step 1: Log in as the Non-Tech User and open Company Details > Web Info.
  const apiInfo = await nonTechUi.openWebInfo();

  // Step 2: In the City Hive panel click Show; the full key is readable.
  await apiInfo.showButton(env.partnerName).click();
  const shownKey = await apiInfo.keyField(env.partnerName).inputValue();

  // Step 3: Click Copy and read the clipboard; it equals the key shown.
  await apiInfo.copyButton(env.partnerName).click();
  const clipboard = await nonTechPage.evaluate(() => navigator.clipboard.readText());
  expect(clipboard).toBe(shownKey);
});
