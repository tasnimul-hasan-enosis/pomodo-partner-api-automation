import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

const zeta = 'QA Order Zeta';
const beta = 'qa order beta';
const alpha = 'QA Order Alpha';

test(tc('71-PAI-TAB-14'), async ({ techUi, tempPartners }) => {
  tempPartners.push(zeta, beta, alpha); // removed after the test, also when it fails

  // Step 1: Log in as the Tech User, open Tech User Config Options and click the API tab.
  let apiTab = await techUi.openApiTab();
  await expect(apiTab.addPartnerButton).toBeVisible();

  // Step 2: Add QA Order Zeta, qa order beta and QA Order Alpha, in that order; "Partner added." each time.
  await apiTab.addPartner(zeta);
  await apiTab.addPartner(beta);
  await apiTab.addPartner(alpha);

  // Step 3: The three test panels appear one after another as Alpha, beta, Zeta (A to Z, case ignored).
  const ordered = (await apiTab.partnerNames.allInnerTexts()).filter((n) => /^qa order /i.test(n));
  expect(ordered).toEqual([alpha, beta, zeta]);

  // Step 4: Reload and open the API tab again; the order is the same.
  apiTab = await techUi.reloadApiTab();
  expect((await apiTab.partnerNames.allInnerTexts()).filter((n) => /^qa order /i.test(n))).toEqual([alpha, beta, zeta]);

  // Step 5: Remove the three test partners; each panel is removed.
  await apiTab.panel(alpha).remove(true);
  await apiTab.panel(beta).remove(true);
  await apiTab.panel(zeta).remove(true);
});
