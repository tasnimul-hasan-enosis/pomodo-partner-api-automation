import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

const tooLong = 'QA Max ' + 'x'.repeat(94); // 101 characters
const maxName = tooLong.slice(0, 100);

test(tc('68-PAI-TAB-11'), async ({ techUi, tempPartners }) => {
  tempPartners.push(maxName); // removed after the test, also when it fails

  // Step 1: Log in as the Tech User, open Tech User Config Options and click the API tab.
  let apiTab = await techUi.openApiTab();
  await expect(apiTab.addPartnerButton).toBeVisible();

  // Step 2: Click Add Partner and type a 101-character name; Partner Name holds only the first 100 characters.
  await apiTab.openAddPartnerPopup();
  await apiTab.addPartnerDialog.enterName(tooLong);
  await expect(apiTab.addPartnerDialog.nameInput).toHaveValue(maxName);

  // Step 3: Click Add Partner; "Partner added." is shown and a panel with the full 100-character name is added.
  await apiTab.addPartnerDialog.submit();
  await apiTab.toast.expectSuccess('Partner added.');
  await expect(apiTab.panel(maxName).root).toBeVisible();

  // Step 4: Reload and open the API tab again; the panel still shows the full 100-character name.
  apiTab = await techUi.reloadApiTab();
  expect(await apiTab.partnerNames.allInnerTexts()).toContain(maxName);

  // Step 5: Remove Partner and YES; "Partner removed." is shown and the panel is removed.
  await apiTab.panel(maxName).remove(true);
});
