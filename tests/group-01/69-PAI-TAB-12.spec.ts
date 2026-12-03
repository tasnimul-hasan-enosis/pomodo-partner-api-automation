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

  // Step 5: Add a partner with angle brackets that are not markup; "Partner added." and the name exactly as typed.
  await apiTab.addPartner(angleBrackets);

  // Step 6: Add a partner with leading and trailing spaces; "Partner added." and the name without the outer spaces.
  await apiTab.openAddPartnerPopup();
  await apiTab.addPartnerDialog.enterName(`   ${trimmed}   `);
  await apiTab.addPartnerDialog.submit();
  await apiTab.toast.expectSuccess('Partner added.');
  await expect(apiTab.panel(trimmed).root).toBeVisible();
  expect(await apiTab.partnerNames.allInnerTexts()).toContain(trimmed);

  // Step 7: Reload and open the API tab again; the five panels still show the same names.
  apiTab = await techUi.reloadApiTab();
  const shown = await apiTab.partnerNames.allInnerTexts();
  expect([punctuation, sqlLike, emoji, angleBrackets, trimmed].filter((n) => !shown.includes(n))).toEqual([]);

  // Step 8: Remove the five test partners; each panel is removed.
  await apiTab.panel(punctuation).remove(true);
  await apiTab.panel(sqlLike).remove(true);
  await apiTab.panel(emoji).remove(true);
  await apiTab.panel(angleBrackets).remove(true);
  await apiTab.panel(trimmed).remove(true);
});
