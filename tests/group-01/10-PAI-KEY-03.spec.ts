import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('10-PAI-KEY-03'), async ({ freshPartner }) => {
  // Steps 1-2: Log in as the Tech User, open the API tab and add City Hive (freshPartner fixture).

  // Step 3: Generate a key.
  await freshPartner.generateKey();

  // Step 4: Click Show and note the key.
  const original = await freshPartner.revealKey();

  // Step 5: Click Regenerate and choose Cancel; the key is unchanged.
  await freshPartner.regenerate(false);
  expect(await freshPartner.revealKey()).toBe(original);

  // Step 6: Click Regenerate again and confirm, then click Show; a different key is shown.
  await freshPartner.regenerate(true);
  expect(await freshPartner.revealKey()).not.toBe(original);

  // Step 7: Remove the partner again.
  await freshPartner.remove(true);
});
