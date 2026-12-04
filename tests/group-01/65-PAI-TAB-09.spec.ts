import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

// Precondition: no partner at all exists for the QA UI retailer location (first-time setup of a brand-new location).
test(tc('65-PAI-TAB-09'), async ({ techUi }) => {
  // Step 1: Log in as the Tech User, open Tech User Config Options and click the API tab.
  const apiTab = await techUi.openApiTab();
  await expect(apiTab.addPartnerButton).toBeVisible();

  // SETUP (not a case step): the empty-state message belongs to the first-time setup view only. A location that
  // already has partners does not meet the precondition, so the case is skipped (not failed, not a defect).
  const partnerCount = await apiTab.panels.count();
  test.skip(
    partnerCount > 0,
    `Precondition not met: the location already has ${partnerCount} partner(s); the empty state applies only to a location with no partner.`,
  );

  // Step 2: Below Add Partner the message "No partners have been added for this location yet." is shown.
  await expect(apiTab.emptyState).toBeVisible();
});
