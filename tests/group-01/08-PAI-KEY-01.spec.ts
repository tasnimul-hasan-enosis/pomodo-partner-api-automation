import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('08-PAI-KEY-01'), async ({ freshPartner }) => {
  // Steps 1-2: Log in as the Tech User, open the API tab and add City Hive (freshPartner fixture).

  // Step 3: Click Generate Key; a masked key is shown with its creation date.
  await freshPartner.generateKey();
  expect(await freshPartner.isKeyMasked()).toBe(true);
  await expect(freshPartner.createdDate).toBeVisible();

  // Step 4: Show, Regenerate and Revoke are offered; Generate Key is no longer shown.
  await expect(freshPartner.showButton).toBeVisible();
  await expect(freshPartner.regenerateButton).toBeVisible();
  await expect(freshPartner.revokeButton).toBeVisible();
  await expect(freshPartner.generateButton).toBeHidden();

  // Step 5: Remove the partner again.
  await freshPartner.remove(true);
});
