import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Precondition: no partner at all exists for the QA UI retailer location.
test(tc('65-PAI-TAB-09'), async ({ techUi }) => {
  // Step 1: Log in as the Tech User, open Tech User Config Options and click the API tab.
  const apiTab = await techUi.openApiTab();
  await expect(apiTab.addPartnerButton).toBeVisible();

  // Step 2: Below Add Partner the message "No partners have been added for this location yet." is shown.
  await expect(apiTab.emptyState).toBeVisible();
});
