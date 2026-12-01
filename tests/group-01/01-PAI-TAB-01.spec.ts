import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('01-PAI-TAB-01'), async ({ techUi }) => {
  // Step 1: Log in as the Tech User (saved session) and open Tech User Config.
  await techUi.open();

  // Step 2: Click the API tab.
  await techUi.apiTab.open();
  await expect(techUi.apiTab.partnerDropdown).toBeVisible();
  await expect(techUi.apiTab.addPartnerButton).toBeVisible();
});
