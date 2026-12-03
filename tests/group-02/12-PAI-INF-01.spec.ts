import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Precondition: the retailer has the Pomodo Gift Card active, so Web Info renders Gift Card Info (TD-02, resolved).
test(tc('12-PAI-INF-01'), async ({ nonTechUi }) => {
  // Step 1: Log in as the Non-Tech User (saved session) and open Configuration > Company Details.
  await nonTechUi.open();
  await expect(nonTechUi.webInfoTab).toBeVisible();

  // Step 2: Click the Web Info tab.
  const apiInfo = await nonTechUi.selectWebInfo();

  // Step 3: Find the Gift Card Info and API Info fieldsets; API Info is below Gift Card Info.
  await expect(apiInfo.giftCardFieldset).toBeVisible();
  await expect(apiInfo.root).toBeVisible();
  expect(await apiInfo.isBelowGiftCardInfo()).toBe(true);
});
