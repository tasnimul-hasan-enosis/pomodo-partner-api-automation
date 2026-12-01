import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('12-PAI-INF-01'), async ({ nonTechUi }) => {
  // Step 1: Log in as the Non-Tech User (saved session) and open Company Details.
  await nonTechUi.open();

  // Step 2: Click the Web Info tab.
  const apiInfo = await nonTechUi.openWebInfo();

  // Step 3: Find the Gift Card Info and API Info fieldsets; API Info is below Gift Card Info.
  await expect(apiInfo.root).toBeVisible();
  expect(await apiInfo.isBelowGiftCardInfo()).toBe(true);
});
