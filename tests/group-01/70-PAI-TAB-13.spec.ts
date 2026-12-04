import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

const markup = 'QA <script>window.__xss=1</script><img src=x onerror="window.__xss=2">';

test(tc('70-PAI-TAB-13'), async ({ techUi, tempPartners }) => {
  tempPartners.push(markup); // removed after the test when it was saved
  // SETUP (not a case step): record any alert/confirm a script would open.
  const dialogs: string[] = [];
  techUi.page.on('dialog', (d) => {
    dialogs.push(d.message());
    void d.dismiss();
  });
  /**
   * Reads the flag the injected markup would set when a script runs.
   * @returns The flag, or null when no script ran.
   */
  const scriptRan = () => techUi.page.evaluate(() => (window as unknown as { __xss?: number }).__xss ?? null);

  // Step 1: Log in as the Tech User, open Tech User Config Options and click the API tab.
  let apiTab = await techUi.openApiTab();
  await expect(apiTab.addPartnerButton).toBeVisible();

  // Step 2: Add a partner whose name contains script and image markup. No script runs; either the partner is added and
  // shown literally ("Partner added."), or a message explains that the name is not allowed. The generic message
  // "An unexpected error occurred while adding the API partner." is not an acceptable refusal (BUG-008).
  await apiTab.openAddPartnerPopup();
  await apiTab.addPartnerDialog.enterName(markup);
  await apiTab.addPartnerDialog.addButton.click();
  const added = apiTab.toast.successWith('Partner added.');
  const refusal = apiTab.toast.error.first(); // toastr shows the newest message first
  await expect(added.or(refusal)).toBeVisible();
  const saved = await added.isVisible();
  expect(await scriptRan()).toBeNull();
  expect(dialogs).toEqual([]);
  await expect(apiTab.toast.error.filter({ hasText: 'An unexpected error occurred while adding the API partner.' })).toHaveCount(0);
  if (!saved) {
    // Refused: the message must name the problem with the name (for example characters that are not allowed).
    await expect(refusal.locator('.toast-message')).toHaveText(/name|character|allowed|invalid|markup|html|[<>]/i);
  }

  // Step 3: Reload and open the API tab again; no script runs; a saved name is shown as plain text, a refused one is absent.
  apiTab = await techUi.reloadApiTab();
  expect(await scriptRan()).toBeNull();
  expect(dialogs).toEqual([]);
  if (saved) {
    expect(await apiTab.partnerNames.allInnerTexts()).toContain(markup);
  } else {
    expect(await apiTab.partnerNames.allInnerTexts()).not.toContain(markup);
  }

  // Step 4: Remove the partner if it was added; the panel is removed.
  if (saved) await apiTab.panel(markup).remove(true);
});
