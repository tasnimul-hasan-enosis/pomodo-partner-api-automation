import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('02-PAI-TAB-02'), async ({ freshApiTab }) => {
  // Step 1: Log in as the Tech User and open Tech User Config Options > API (freshApiTab fixture).
  await expect(freshApiTab.addPartnerButton).toBeVisible();

  // Step 2: Click Add Partner; the Add Partner popup opens with an empty Partner Name field.
  await freshApiTab.openAddPartnerPopup();
  await expect(freshApiTab.addPartnerDialog.heading).toBeVisible();
  await expect(freshApiTab.addPartnerDialog.nameInput).toHaveValue('');

  // Step 3: Enter City Hive and click Add Partner; the popup closes, "Partner added." shows and the panel appears.
  await freshApiTab.addPartnerDialog.enterName(env.partnerName);
  await freshApiTab.addPartnerDialog.addButton.click();
  await expect(freshApiTab.addPartnerDialog.root).toBeHidden();
  await expect(freshApiTab.toast.successWith('Partner added.')).toBeVisible();
  const panel = freshApiTab.panel(env.partnerName);
  await expect(panel.root).toBeVisible();

  // Step 4: Click Remove Partner and YES; "Partner removed." shows (checked by remove) and the panel is removed.
  await panel.remove(true);
  await expect(panel.root).toBeHidden();
});
