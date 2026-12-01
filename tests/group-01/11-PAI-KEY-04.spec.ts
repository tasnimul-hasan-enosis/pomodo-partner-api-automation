import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('11-PAI-KEY-04'), async ({ freshPartner }) => {
  // Steps 1-2: Log in as the Tech User, open the API tab and add City Hive (freshPartner fixture).

  // Step 3: Generate a key.
  await freshPartner.generateKey();

  // Step 4: Click Revoke and choose Cancel; the key is still shown.
  await freshPartner.revoke(false);
  await expect(freshPartner.keyField).toBeVisible();

  // Step 5: Click Revoke again and confirm; the key is removed and Generate Key is shown again.
  await freshPartner.revoke(true);
  await expect(freshPartner.keyField).toBeHidden();
  await expect(freshPartner.generateButton).toBeVisible();

  // Step 6: Remove the partner again.
  await freshPartner.remove(true);
});
