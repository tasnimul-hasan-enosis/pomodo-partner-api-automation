import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Needs an enabled City Hive partner with a key, prepared by a Tech User (PRE-0, PRE-1, TD-01).
test(tc('13-PAI-INF-02'), async ({ nonTechUi }) => {
  // Step 1: Log in as the Non-Tech User and open Company Details > Web Info.
  const apiInfo = await nonTechUi.openWebInfo();

  // Step 2: Find the City Hive panel in API Info; the status is Enabled.
  await expect(apiInfo.statusOf(env.partnerName)).toHaveText(/enabled/i);

  // Step 3: The Inventory endpoint is listed; the key is masked with Show and Copy buttons.
  await expect(apiInfo.partner(env.partnerName)).toContainText(/inventory/i);
  await expect(apiInfo.showButton(env.partnerName)).toBeVisible();
  await expect(apiInfo.copyButton(env.partnerName)).toBeVisible();

  // Step 4: The last-used information is shown.
  await expect(apiInfo.lastUsed(env.partnerName)).toBeVisible();
});
