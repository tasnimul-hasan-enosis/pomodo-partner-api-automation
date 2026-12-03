import { expect, test } from '../../src/fixtures';
import { SwaggerDocsPage } from '../../src/pages/SwaggerDocsPage';
import { tc } from '../../src/testcases/tc';

// Any value works here; the dialog does not check it. A dummy value keeps real keys out of the page.
const dummyKey = 'qa-dummy-key-0000';

test(tc('73-PAI-TAB-16'), async ({ techUi }) => {
  // Step 1: Open the documentation from the API tab; the Authorize button shows an open lock.
  const apiTab = await techUi.openApiTab();
  const docs = new SwaggerDocsPage(await techUi.openInNewTab(apiTab.docsLink));
  await docs.waitUntilLoaded();
  await expect(docs.authorizeButton).toHaveClass(/(^|\s)unlocked(\s|$)/);

  // Step 2: Click Authorize; the dialog shows ApiKey (apiKey), its description, Name X-Api-Key and In header.
  await docs.authorizeButton.click();
  await expect(docs.authDialog).toContainText('Available authorizations');
  await expect(docs.authDialog).toContainText('ApiKey (apiKey)');
  await expect(docs.authDialog).toContainText('Partner API key from Company Details > API Info.');
  await expect(docs.authDialog).toContainText('Name: X-Api-Key');
  await expect(docs.authDialog).toContainText('In: header');

  // Step 3: Type a key and click Authorize; "Authorized", the value is masked and Logout is offered.
  await docs.authValueInput.fill(dummyKey);
  await docs.authApplyButton.click();
  await expect(docs.authDialog).toContainText('Authorized');
  await expect(docs.authDialog).toContainText('******');
  await expect(docs.authDialog).not.toContainText(dummyKey);
  await expect(docs.authLogoutButton).toBeVisible();

  // Step 4: Click Close; the dialog closes and the Authorize button shows a closed lock.
  await docs.authCloseButton.click();
  await expect(docs.authDialog).toBeHidden();
  await expect(docs.authorizeButton).toHaveClass(/(^|\s)locked(\s|$)/);

  // Step 5: Authorize, Logout, Close; the value field is empty again and the lock is open.
  await docs.authorizeButton.click();
  await docs.authLogoutButton.click();
  await expect(docs.authValueInput).toHaveValue('');
  await docs.authCloseButton.click();
  await expect(docs.authorizeButton).toHaveClass(/(^|\s)unlocked(\s|$)/);
  await docs.page.close();
});
