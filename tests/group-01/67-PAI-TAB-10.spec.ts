import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test(tc('67-PAI-TAB-10'), async ({ techUi }) => {
  // Step 1: Log in as the Tech User, open Tech User Config Options and click the API tab.
  const apiTab = await techUi.openApiTab();
  await expect(apiTab.docsLink).toBeVisible();

  // Step 2: Click View the Partner API documentation; a new tab opens the Swagger UI page "Pomodo Partner API" at /swagger/ui/index.
  const docs = await techUi.openInNewTab(apiTab.docsLink);
  await expect(docs).toHaveURL(/\/swagger\/ui\/index/);
  await expect(docs).toHaveTitle('Pomodo Partner API');
  await docs.close();
});
