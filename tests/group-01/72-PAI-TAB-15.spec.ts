import { expect, test } from '../../src/fixtures';
import { SwaggerDocsPage } from '../../src/pages/SwaggerDocsPage';
import { tc } from '../../src/testcases/tc';

test(tc('72-PAI-TAB-15'), async ({ techUi }) => {
  // Step 1: Open Tech User Config Options > API and click View the Partner API documentation; Swagger UI opens in a new tab.
  const apiTab = await techUi.openApiTab();
  const docs = new SwaggerDocsPage(await techUi.openInNewTab(apiTab.docsLink));
  await docs.waitUntilLoaded();

  // Step 2: The header says read-only, X-Api-Key over HTTPS and 60 requests per minute per key; Schemes shows https.
  await expect(docs.readOnlyBadge).toBeVisible();
  await expect(docs.info).toContainText('Authenticate every request with the X-Api-Key header over HTTPS.');
  await expect(docs.info).toContainText('Limit: 60 requests per minute per key.');
  await expect(docs.schemeOptions).toHaveText(['https']);

  // Step 3: Expand GET /api/v1/partners/inventory; No parameters and the responses 200, 401, 403, 429, 500, 503.
  await docs.expandInventoryOperation();
  await expect(docs.noParametersMessage).toBeVisible();
  await expect(docs.documentedResponseCodes).toHaveText(['200', '401', '403', '429', '500', '503']);

  // Step 4: 401 names invalid_api_key; 403 names partner_disabled and endpoint_not_enabled.
  await expect(docs.inventoryOperation).toContainText('Key is missing, invalid or revoked (invalid_api_key).');
  await expect(docs.inventoryOperation).toContainText('(partner_disabled)');
  await expect(docs.inventoryOperation).toContainText('(endpoint_not_enabled)');

  // Step 5: Expand Models; the six models are listed.
  await docs.modelsToggle.click();
  await expect(docs.models).toHaveText([
    /PartnerInventoryResponse/,
    /PartnerInventoryProduct/,
    /PartnerInventoryTax/,
    /PartnerInventoryPrice/,
    /PartnerApiErrorResponse/,
    /PartnerApiError/,
  ]);

  // Step 6: The Response content type list offers only JSON types (the API answers JSON also when XML is asked for).
  await expect(docs.responseContentTypeOptions).not.toHaveCount(0);
  const contentTypes = await docs.responseContentTypeOptions.allInnerTexts();
  expect(contentTypes.map((t) => t.trim())).toContain('application/json');
  expect(contentTypes.map((t) => t.trim()).filter((t) => !/^(application|text)\/json$/.test(t))).toEqual([]);
  await docs.page.close();
});
