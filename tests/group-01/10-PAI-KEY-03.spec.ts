import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('10-PAI-KEY-03'), async ({ freshPartner }) => {
  // Steps 1-2: Log in as the Tech User, open the API tab and add City Hive (freshPartner fixture).

  // Step 3: Generate a key; it is masked.
  await freshPartner.generateKey();
  expect(await freshPartner.isKeyMasked()).toBe(true);

  // Step 4: Click Show and note the key.
  const original = await freshPartner.revealKey();

  // Step 5: Click Regenerate; a confirmation warns that the current key stops working immediately.
  await freshPartner.regenerateButton.click();
  await expect(freshPartner.confirmDialog.message).toHaveText(
    `Regenerating the key stops the current key from working immediately. ${env.partnerName} will not be able to pull data for this location until it receives the new key. Continue?`,
  );
  await expect(freshPartner.confirmDialog.yesButton).toHaveText('YES');
  await expect(freshPartner.confirmDialog.noButton).toHaveText('NO');

  // Step 6: Click NO; the dialog closes and the key is unchanged.
  await freshPartner.confirmDialog.cancel();
  await expect(freshPartner.keyValue).toHaveText(original);

  // Step 7: Click Regenerate again and YES ("API key regenerated." is checked by regenerate), then Show; the key differs.
  await freshPartner.regenerate(true);
  expect(await freshPartner.revealKey()).not.toBe(original);

  // Step 8: Remove the partner again.
  await freshPartner.remove(true);
  await expect(freshPartner.root).toBeHidden();
});
