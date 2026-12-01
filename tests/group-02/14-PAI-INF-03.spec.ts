import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Needs an enabled City Hive partner with a key, prepared by a Tech User (PRE-0, PRE-1, TD-01).
test(tc('14-PAI-INF-03'), async ({ nonTechUi }) => {
  // Step 1: Log in as the Non-Tech User and open Company Details > Web Info.
  const apiInfo = await nonTechUi.openWebInfo();

  // Step 2: Look for controls to add, enable, generate, regenerate, revoke or remove; there are none.
  await expect(apiInfo.managementControls).toHaveCount(0);

  // Step 3: Read the note; it tells the Non-Tech User to contact support.
  await expect(apiInfo.contactSupportNote).toBeVisible();
});
