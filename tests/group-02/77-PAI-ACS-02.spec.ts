import { PartnerAdminActions } from '../../src/api/PartnerAdminActions';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

const target = 'QA Access Check';
const probe = 'QA Access Probe';
const notAllowed = 'You are not allowed to perform this action.';

test(tc('77-PAI-ACS-02'), async ({ techUi, techPage, nonTechPage, tempPartners }) => {
  tempPartners.push(target, probe); // removed after the test, also when it fails

  // Step 1: Log in as the Tech User, open the API tab and add QA Access Check; Disabled and no key.
  let apiTab = await techUi.openApiTab();
  const panel = await apiTab.addPartner(target);
  expect(await panel.isEnabled()).toBe(false);
  await expect(panel.noKeyMessage).toBeVisible();
  const id = await new PartnerAdminActions(techPage.request).partnerId(target); // SETUP (not a case step): the partner id
  const asNonTech = new PartnerAdminActions(nonTechPage.request);

  // Step 2: As the Non-Tech User, send Add Partner (QA Access Probe); refused.
  const add = await asNonTech.send('AddApiPartner', { partnerName: probe });
  expect(add.Success).toBe(false);
  expect(add.Message).toBe(notAllowed);

  // Step 3: As the Non-Tech User, send Generate Key for QA Access Check; refused.
  const generate = await asNonTech.send('GenerateApiPartnerKey', { partnerId: id });
  expect(generate.Success).toBe(false);
  expect(generate.Message).toBe(notAllowed);

  // Step 4: As the Non-Tech User, send API Status Enabled for QA Access Check; refused.
  const enable = await asNonTech.send('SetApiPartnerEnabled', { partnerId: id, enabled: true });
  expect(enable.Success).toBe(false);
  expect(enable.Message).toBe(notAllowed);

  // Step 5: As the Non-Tech User, send Remove Partner for QA Access Check; refused.
  const remove = await asNonTech.send('RemoveApiPartner', { partnerId: id });
  expect(remove.Success).toBe(false);
  expect(remove.Message).toBe(notAllowed);

  // Step 6: As the Tech User, reload the API tab; no QA Access Probe, and QA Access Check is still Disabled with no key.
  apiTab = await techUi.reloadApiTab();
  expect(await apiTab.partnerNames.allInnerTexts()).not.toContain(probe);
  const after = apiTab.panel(target);
  await expect(after.root).toBeVisible();
  expect(await after.isEnabled()).toBe(false);
  await expect(after.noKeyMessage).toBeVisible();

  // Step 7: Remove QA Access Check; the panel is removed.
  await after.remove(true);
});
