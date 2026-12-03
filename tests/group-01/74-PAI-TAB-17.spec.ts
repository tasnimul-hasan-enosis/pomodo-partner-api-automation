import { env, requireValue } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { SwaggerDocsPage } from '../../src/pages/SwaggerDocsPage';
import { tc } from '../../src/testcases/tc';

// Sends 3 inventory requests (one with API_KEY_A); keep a minute away from the API cases (60 per minute per key).
test(tc('74-PAI-TAB-17'), async ({ techUi }) => {
  const apiKey = requireValue('API_KEY_A', env.apiKeys.a);

  // Step 1: Open the documentation from the API tab; the Swagger UI page opens in a new tab.
  const apiTab = await techUi.openApiTab();
  const docs = new SwaggerDocsPage(await techUi.openInNewTab(apiTab.docsLink));
  await docs.waitUntilLoaded();

  // Step 2: Expand the operation and Execute without authorizing; 401 with invalid_api_key, request URL over https.
  await docs.expandInventoryOperation();
  await docs.execute();
  await expect(docs.liveStatus).toHaveText('401');
  await expect(docs.liveBody).toContainText('"code": "invalid_api_key"');
  await expect(docs.requestUrl).toHaveText(`${env.apiBaseUrl}${env.inventoryPath}`);
  expect(env.apiBaseUrl).toMatch(/^https:\/\//);

  // Step 3: Authorize with an invalid key, Clear and Execute; 401 with invalid_api_key and the curl sends X-Api-Key.
  await docs.authorize('qa-invalid-key-0000');
  await docs.execute();
  await expect(docs.liveStatus).toHaveText('401');
  await expect(docs.liveBody).toContainText('"code": "invalid_api_key"');
  await expect(docs.curlCommand).toContainText('X-Api-Key');

  // Step 4: Log out, authorize with API_KEY_A, Clear and Execute; 200 and a body starting with {"count":.
  await docs.authorize(apiKey);
  await docs.execute();
  await expect(docs.liveStatus).toHaveText('200');
  await expect(docs.liveBody).toContainText(/^\{"count":\d+,"products":\[/);

  // Step 5: Authorize, Logout and Close; the Authorize button shows an open lock.
  await docs.logout();
  await expect(docs.authorizeButton).toHaveClass(/(^|\s)unlocked(\s|$)/);
  await docs.page.close();
});
