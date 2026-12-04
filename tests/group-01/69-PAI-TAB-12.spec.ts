import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

const punctuation = "QA Partner-Name_1.2, (Test) & Co's #3";
const sqlLike = "QA '; DROP TABLE ApiPartner;--";
const emoji = 'QA 🚀 ★ Émoji';
const angleBrackets = 'QA 1 < 2 > 0';
const trimmed = 'QA Trim Test';

test(tc('69-PAI-TAB-12'), async ({ techUi, tempPartners }) => {
  tempPartners.push(punctuation, sqlLike, emoji, angleBrackets, trimmed); // removed after the test, also when it fails

  // Step 1: Log in as the Tech User, open Tech User Config Options and click the API tab.
  let apiTab = await techUi.openApiTab();
  await expect(apiTab.addPartnerButton).toBeVisible();

  // Step 2: Add a partner with letters, digits, spaces and punctuation; "Partner added." and the name exactly as typed.
  await apiTab.addPartner(punctuation);

  // Step 3: Add a partner with SQL-like characters; "Partner added." and the name exactly as typed.
  await apiTab.addPartner(sqlLike);

  // Step 4: Add a partner with an emoji, a symbol and an accented letter; "Partner added." and the name exactly as typed.
  await apiTab.addPartner(emoji);

  // Step 5: Add a partner with angle brackets that are not markup; refused with the < > message, popup open, no panel. Cancel.
  await apiTab.openAddPartnerPopup();
  await apiTab.addPartnerDialog.enterName(angleBrackets);
  await apiTab.addPartnerDialog.addButton.click();
  await expect(apiTab.toast.errorWith('Partner name cannot contain HTML tags or the characters < and >.')).toBeVisible();
  await expect(apiTab.addPartnerDialog.root).toBeVisible();
  expect(await apiTab.partnerNames.allInnerTexts()).not.toContain(angleBrackets);
  await apiTab.addPartnerDialog.cancel();
  // SETUP (not a case step): dismiss the step-5 error toast (it stays until closed), so step 6 reads only its own message.
  await apiTab.toast.errorWith('Partner name cannot contain HTML tags').click();
  await expect(apiTab.toast.errorWith('Partner name cannot contain HTML tags')).toBeHidden();

  // Step 6: Add a partner with leading and trailing spaces; "Partner added." and the name without the outer spaces.
  await apiTab.openAddPartnerPopup();
  await apiTab.addPartnerDialog.enterName(`   ${trimmed}   `);
  await apiTab.addPartnerDialog.submit();
  await apiTab.toast.expectSuccess('Partner added.');
  await expect(apiTab.panel(trimmed).root).toBeVisible();
  expect(await apiTab.partnerNames.allInnerTexts()).toContain(trimmed);

  // Step 7: Reload and open the API tab again; the four added panels still show the same names; no QA 1 < 2 > 0 panel.
  apiTab = await techUi.reloadApiTab();
  const shown = await apiTab.partnerNames.allInnerTexts();
  expect([punctuation, sqlLike, emoji, trimmed].filter((n) => !shown.includes(n))).toEqual([]);
  expect(shown).not.toContain(angleBrackets);

  // Step 8: Remove the four test partners; each panel is removed.
  await apiTab.panel(punctuation).remove(true);
  await apiTab.panel(sqlLike).remove(true);
  await apiTab.panel(emoji).remove(true);
  await apiTab.panel(trimmed).remove(true);
});
