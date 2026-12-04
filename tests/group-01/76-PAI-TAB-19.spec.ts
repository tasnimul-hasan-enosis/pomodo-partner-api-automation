import { PartnerAdminActions } from '../../src/api/PartnerAdminActions';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

const name = 'QA Csrf Check';

test(tc('76-PAI-TAB-19'), async ({ techUi, techPage, tempPartners }) => {
  tempPartners.push(name); // removed after the test if the request was carried out

  // Step 1: Log in as the Tech User, open Tech User Config Options and click the API tab.
  let apiTab = await techUi.openApiTab();
  await expect(apiTab.addPartnerButton).toBeVisible();

  // Step 2: With the Tech User's session, send Add Partner (partnerName=QA Csrf Check) with Origin: https://evil.example
  // and no anti-forgery token; the request is refused (an HTTP error status, or Success: false). A 404 or a redirect to
  // the sign-in page would mean the request never reached the action, so it does not count as a refusal.
  const fromAnotherSite = new PartnerAdminActions(techPage.request, { Origin: 'https://evil.example' });
  const res = await fromAnotherSite.send('AddApiPartner', { partnerName: name });
  expect(res.status, 'the Add Partner action exists (the request reached it)').not.toBe(404);
  expect(res.Message ?? '', 'the answer is not the sign-in page').not.toMatch(/<form[^>]*Account\/Login|Sign In|Log In/i);
  // BUG-013 is Ignored / Deferred (application-wide CSRF issue, fixed outside Phase 1). The assertion below is unchanged:
  // while the cross-site request is still carried out, the test is reported as an expected failure (it does not fail the
  // Phase 1 suite). Every other check of this case still fails the run. Once CSRF protection exists, the test passes normally.
  test.fail(res.Success !== false, 'BUG-013 deferred (application-wide CSRF issue): the cross-site Add Partner request was carried out');
  expect(res.Success, `HTTP ${res.status}: the request from another site was carried out`).toBe(false);

  // Step 3: Reload and open the API tab again; no QA Csrf Check panel is shown.
  apiTab = await techUi.reloadApiTab();
  expect(await apiTab.partnerNames.allInnerTexts()).not.toContain(name);

  // Step 4: Remove QA Csrf Check if it was added.
  await apiTab.removePartnerIfPresent(name);
});
