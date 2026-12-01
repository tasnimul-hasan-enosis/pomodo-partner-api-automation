import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('09-PAI-KEY-02'), async ({ freshPartner }) => {
  // Steps 1-2: Log in as the Tech User, open the API tab and add City Hive (freshPartner fixture).

  // Step 3: Click Generate Key.
  await freshPartner.generateKey();

  // Step 4: Look at the key before clicking anything; it is masked.
  expect(await freshPartner.isKeyMasked()).toBe(true);

  // Step 5: Click Show; the full key is readable.
  const key = await freshPartner.revealKey();
  expect(key.length).toBeGreaterThan(10);

  // Step 6: Remove the partner again.
  await freshPartner.remove(true);
});
