import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('06-PAI-TAB-06'), async ({ freshApiTab }) => {
  // Step 1: Log in as the Tech User and open Tech User Config Options > API (freshApiTab fixture).

  // Step 2: Add City Hive.
  const panel = await freshApiTab.addPartner(env.partnerName);

  // Step 3: Click Remove Partner; a confirmation explains the effect and offers YES and NO.
  await panel.removeButton.click();
  await expect(panel.confirmDialog.message).toHaveText(
    `Removing ${env.partnerName} revokes its API key and removes it from this location. The partner will stop working for this store. Continue?`,
  );
  await expect(panel.confirmDialog.yesButton).toHaveText('YES');
  await expect(panel.confirmDialog.noButton).toHaveText('NO');

  // Step 4: Click NO; the dialog closes and the panel is still shown.
  await panel.confirmDialog.cancel();
  await expect(panel.root).toBeVisible();

  // Step 5: Click Remove Partner again and YES; "Partner removed." shows (checked by remove) and the panel is removed.
  await panel.remove(true);
  await expect(panel.root).toBeHidden();
});
