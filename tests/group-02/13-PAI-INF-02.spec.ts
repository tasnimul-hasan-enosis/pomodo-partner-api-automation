import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Needs an enabled City Hive partner with Inventory selected and a key, prepared by a Tech User (PRE-0, PRE-1, TD-01).
test(tc('13-PAI-INF-02'), async ({ nonTechUi }) => {
  // Step 1: Log in as the Non-Tech User and open Company Details > Web Info; API Info is shown.
  const apiInfo = await nonTechUi.openWebInfo();
  await expect(apiInfo.root).toBeVisible();

  // Step 2: Find the City Hive panel; the API Status button reads Enabled.
  const panel = apiInfo.partner(env.partnerName);
  await expect(panel.statusToggle).toHaveText('Enabled');

  // Step 3: Inventory is selected; the key is masked with Show and Copy buttons.
  await expect.poll(() => panel.isEndpointSelected('Inventory')).toBe(true);
  expect(await panel.isKeyMasked()).toBe(true);
  await expect(panel.showButton).toBeVisible();
  await expect(panel.copyButton).toBeVisible();

  // Step 4: Created On and Last Used are shown.
  await expect(await panel.createdOn()).toBeVisible();
  await expect(await panel.lastUsed()).toBeVisible();
});
