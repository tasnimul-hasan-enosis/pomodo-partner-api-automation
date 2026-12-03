import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('64-PAI-TAB-08'), async ({ freshApiTab }) => {
  const dialog = freshApiTab.addPartnerDialog;
  const panel = freshApiTab.panel(env.partnerName);

  // Step 1: Log in as the Tech User and open Tech User Config Options > API (freshApiTab fixture).
  await expect(freshApiTab.addPartnerButton).toBeVisible();

  // Step 2: Click Add Partner; Partner Name is empty and the Add Partner button is disabled.
  await freshApiTab.openAddPartnerPopup();
  await expect(dialog.nameInput).toHaveValue('');
  await expect(dialog.addButton).toBeDisabled();

  // Step 3: Type only spaces; Add Partner stays disabled.
  await dialog.enterName('   ');
  await expect(dialog.addButton).toBeDisabled();

  // Step 4: Replace the text with City Hive; Add Partner is enabled.
  await dialog.enterName(env.partnerName);
  await expect(dialog.addButton).toBeEnabled();

  // Step 5: Click Cancel; the popup closes and no City Hive panel is added.
  await dialog.cancel();
  await expect(dialog.root).toBeHidden();
  await expect(panel.root).toBeHidden();

  // Step 6: Click Add Partner again; the popup opens with an empty Partner Name field.
  await freshApiTab.openAddPartnerPopup();
  await expect(dialog.nameInput).toHaveValue('');

  // Step 7: Click the X (Close) button; the popup closes and no City Hive panel is added.
  await dialog.close();
  await expect(dialog.root).toBeHidden();
  await expect(panel.root).toBeHidden();
});
