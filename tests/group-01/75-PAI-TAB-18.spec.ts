import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

const name = 'QA Dup Partner';

test(tc('75-PAI-TAB-18'), async ({ techUi, tempPartners }) => {
  tempPartners.push(name); // removed after the test, also when it fails

  // Step 1: Log in as the Tech User, open Tech User Config Options and click the API tab.
  let apiTab = await techUi.openApiTab();
  await expect(apiTab.addPartnerButton).toBeVisible();

  // Step 2: Add a partner named QA Dup Partner; "Partner added." and one panel.
  await apiTab.addPartner(name);
  expect((await apiTab.partnerNames.allInnerTexts()).filter((n) => /^qa dup partner$/i.test(n.trim()))).toEqual([name]);

  // Step 3: Add QA Dup Partner again; the duplicate message, the popup stays open, no second panel.
  await apiTab.openAddPartnerPopup();
  await apiTab.addPartnerDialog.enterName(name);
  await apiTab.addPartnerDialog.addButton.click();
  await expect(apiTab.toast.errorWith(`A partner named '${name}' already exists for this location.`)).toBeVisible();
  await expect(apiTab.addPartnerDialog.root).toBeVisible();
  expect((await apiTab.partnerNames.allInnerTexts()).filter((n) => /^qa dup partner$/i.test(n.trim()))).toEqual([name]);

  // Step 4: Replace the name with qa dup partner (lower case); the duplicate message, the popup stays open, no second panel.
  await apiTab.addPartnerDialog.enterName('qa dup partner');
  await apiTab.addPartnerDialog.addButton.click();
  await expect(apiTab.toast.errorWith("A partner named 'qa dup partner' already exists for this location.")).toBeVisible();
  await expect(apiTab.addPartnerDialog.root).toBeVisible();
  expect((await apiTab.partnerNames.allInnerTexts()).filter((n) => /^qa dup partner$/i.test(n.trim()))).toEqual([name]);

  // Step 5: Click Cancel, reload and open the API tab again; exactly one panel is named QA Dup Partner (any case).
  await apiTab.addPartnerDialog.cancel();
  apiTab = await techUi.reloadApiTab();
  expect((await apiTab.partnerNames.allInnerTexts()).filter((n) => /^qa dup partner$/i.test(n.trim()))).toEqual([name]);

  // Step 6: Remove QA Dup Partner; the panel is removed.
  await apiTab.panel(name).remove(true);
});
