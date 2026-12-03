import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('66-PAI-ACS-01'), async ({ nonTechUi, techConfigAsNonTech }) => {
  // Step 1: Log in as the Non-Tech User and open Configuration > Company Details; there is no Tech Control section.
  await nonTechUi.open();
  await expect(nonTechUi.techControlMenu).toBeHidden();

  // Step 2: Open the Tech User Config Options address directly; it is refused and no API tab is shown.
  await techConfigAsNonTech.open();
  await expect(techConfigAsNonTech.notValidForUser).toBeVisible();
  await expect(techConfigAsNonTech.apiTab.tabHeader).toBeHidden();
});
