import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('01-PAI-TAB-01'), async ({ techUi }) => {
  // Step 1: Log in as the Tech User (saved session) and open Configuration > Tech User Config Options.
  await techUi.openAsTechUser();
  await expect(techUi.heading).toBeVisible();

  // Step 2: Click the API tab; it shows the info banner, the Add Partner button and the documentation link.
  await techUi.apiTab.open();
  await expect(techUi.apiTab.introBanner).toBeVisible();
  await expect(techUi.apiTab.addPartnerButton).toBeVisible();
  await expect(techUi.apiTab.docsLink).toBeVisible();
});
