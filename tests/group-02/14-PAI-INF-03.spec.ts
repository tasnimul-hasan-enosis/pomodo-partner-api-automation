import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Needs an enabled City Hive partner with a key, prepared by a Tech User (PRE-0, PRE-1, TD-01).
test(tc('14-PAI-INF-03'), async ({ nonTechUi }) => {
  // Step 1: Log in as the Non-Tech User and open Company Details > Web Info; API Info is shown.
  const apiInfo = await nonTechUi.openWebInfo();
  const panel = apiInfo.partner(env.partnerName);
  await expect(panel.root).toBeVisible();

  // Step 2: No add, generate, regenerate, revoke or remove buttons; API Status and endpoint buttons are disabled.
  await expect(apiInfo.managementControls).toHaveCount(0);
  await expect(panel.statusToggle).toBeDisabled();
  await expect(panel.endpoint('Inventory')).toBeDisabled();
  await expect(panel.endpoint('Customers')).toBeDisabled();
  await expect(panel.endpoint('Transactions')).toBeDisabled();

  // Step 3: The note tells the Non-Tech User to contact Pomodo support.
  await expect(apiInfo.contactSupportNote).toBeVisible();

  // Step 4: The View the Partner API documentation link is shown in the fieldset.
  await expect(apiInfo.docsLink).toBeVisible();
});
