import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('11-PAI-KEY-04'), async ({ freshPartner }) => {
  // Steps 1-2: Log in as the Tech User, open the API tab and add City Hive (freshPartner fixture).

  // Step 3: Generate a key; it is masked.
  await freshPartner.generateKey();
  expect(await freshPartner.isKeyMasked()).toBe(true);

  // Step 4: Click Revoke; a confirmation warns that the key stops working immediately.
  await freshPartner.revokeButton.click();
  await expect(freshPartner.confirmDialog.message).toHaveText(
    `Revoking the key stops it from working immediately. ${env.partnerName} will not be able to pull data for this location until a new key is generated. Continue?`,
  );
  await expect(freshPartner.confirmDialog.yesButton).toHaveText('YES');
  await expect(freshPartner.confirmDialog.noButton).toHaveText('NO');

  // Step 5: Click NO; the dialog closes and the key is still shown.
  await freshPartner.confirmDialog.cancel();
  await expect(freshPartner.keyValue).toBeVisible();

  // Step 6: Click Revoke again and YES ("API key revoked." is checked by revoke); no key, Generate Key is offered.
  await freshPartner.revoke(true);
  await expect(freshPartner.noKeyMessage).toBeVisible();
  await expect(freshPartner.generateButton).toBeVisible();

  // Step 7: Remove the partner again.
  await freshPartner.remove(true);
  await expect(freshPartner.root).toBeHidden();
});
