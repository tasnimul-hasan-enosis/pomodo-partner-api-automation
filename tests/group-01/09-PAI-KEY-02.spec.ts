import { maskOf } from '../../src/components/PartnerPanelBase';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('09-PAI-KEY-02'), async ({ freshPartner }) => {
  // Steps 1-2: Log in as the Tech User, open the API tab and add City Hive (freshPartner fixture).

  // Step 3: Click Generate Key; a key is shown in the API Key column.
  await freshPartner.generateKey();
  await expect(freshPartner.keyValue).toBeVisible();

  // Step 4: Before clicking anything the key is masked and Show is offered.
  expect(await freshPartner.isKeyMasked()).toBe(true);
  const masked = (await freshPartner.keyValue.innerText()).trim();
  await expect(freshPartner.showButton).toBeVisible();

  // Step 5: Click Show; the full key is readable and the button changes to Hide.
  const key = await freshPartner.revealKey();
  expect(key, 'the revealed key holds no mask characters').not.toContain('•');
  expect(key.length).toBeGreaterThan(20);
  expect(maskOf(key), 'the revealed key starts and ends like the masked key').toBe(masked);
  await expect(freshPartner.hideButton).toBeVisible();

  // Step 6: Click Hide; the key is masked again and the button changes back to Show.
  await freshPartner.hideKey();
  expect(await freshPartner.isKeyMasked(key)).toBe(true);

  // Step 7: Remove the partner again.
  await freshPartner.remove(true);
  await expect(freshPartner.root).toBeHidden();
});
