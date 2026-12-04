import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('08-PAI-KEY-01'), async ({ freshPartner }) => {
  // Steps 1-2: Log in as the Tech User, open the API tab and add City Hive (freshPartner fixture); no key yet.
  await expect(freshPartner.noKeyMessage).toBeVisible();

  // Step 3: Click Generate Key; "API key generated." shows (checked by generateKey) and the key is masked.
  await freshPartner.generateKey();
  expect(await freshPartner.isKeyMasked()).toBe(true);

  // Step 4: Created On shows a date and time; Last Used reads Never.
  await expect(await freshPartner.createdOn()).toHaveText(/\d{2}\/\d{2}\/\d{4} \d{1,2}:\d{2}:\d{2} [AP]M/);
  await expect(await freshPartner.lastUsed()).toHaveText('Never');

  // Step 5: Show, Regenerate and Revoke are offered; Generate Key is no longer shown.
  await expect(freshPartner.showButton).toBeVisible();
  await expect(freshPartner.regenerateButton).toBeVisible();
  await expect(freshPartner.revokeButton).toBeVisible();
  await expect(freshPartner.generateButton).toBeHidden();

  // Step 6: Remove the partner again.
  await freshPartner.remove(true);
  await expect(freshPartner.root).toBeHidden();
});
