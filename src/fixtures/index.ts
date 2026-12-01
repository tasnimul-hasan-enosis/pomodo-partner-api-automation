import { test as base, expect, type Page } from '@playwright/test';
import { PartnerApiClient } from '../api/PartnerApiClient';
import type { ApiTab } from '../components/ApiTab';
import type { PartnerPanel } from '../components/PartnerPanel';
import { env } from '../config/env';
import { CompanyDetailsPage } from '../pages/CompanyDetailsPage';
import { TechUserConfigPage } from '../pages/TechUserConfigPage';
import { TestDataProvider, UnimplementedTestData } from '../testdata/TestDataProvider';
import { extractTcIds, getTestCase, openBlockersFor } from '../testcases/registry';

/** The fixtures that specs can ask for in their test function. */
type Fixtures = {
  /** Automatic: skips the test while any of its blockers (feature, query or test data) is open. */
  enforceBlockers: void;
  /** Browser page signed in as the Tech User (saved session). */
  techPage: Page;
  /** Browser page signed in as the Non-Tech User (saved session). */
  nonTechPage: Page;
  /** Tech User Config page object on the Tech User's page. */
  techUi: TechUserConfigPage;
  /** Company Details page object on the Non-Tech User's page. */
  nonTechUi: CompanyDetailsPage;
  /** API tab opened with NO City Hive partner present; any partner left behind is removed after the test. */
  freshApiTab: ApiTab;
  /** A new, clean City Hive panel (Enabled off, no key); removed after the test. */
  freshPartner: PartnerPanel;
  /** Typed client of the Partner API; attaches the request/response evidence to a failed test. */
  partnerApi: PartnerApiClient;
  /** Test-data provider (placeholder until TD-01 is decided). */
  testData: TestDataProvider;
};

const CLIPBOARD = ['clipboard-read', 'clipboard-write'];

export const test = base.extend<Fixtures>({
  enforceBlockers: [
    async ({}, use, testInfo) => {
      const id = extractTcIds(testInfo.title)[0];
      if (id) {
        const found = getTestCase(id);
        if (!found) throw new Error(`Test references unknown test case ${id}`);
        const open = openBlockersFor(found);
        if (open.length) testInfo.skip(true, `Blocked by: ${open.join(', ')}`);
      }
      await use();
    },
    { auto: true },
  ],

  techPage: async ({ browser, enforceBlockers }, use) => {
    const ctx = await browser.newContext({ storageState: env.authState.tech, permissions: CLIPBOARD });
    await use(await ctx.newPage());
    await ctx.close();
  },
  nonTechPage: async ({ browser, enforceBlockers }, use) => {
    const ctx = await browser.newContext({ storageState: env.authState.nonTech, permissions: CLIPBOARD });
    await use(await ctx.newPage());
    await ctx.close();
  },

  techUi: async ({ techPage }, use) => use(new TechUserConfigPage(techPage)),
  nonTechUi: async ({ nonTechPage }, use) => use(new CompanyDetailsPage(nonTechPage)),

  freshApiTab: async ({ techUi }, use) => {
    const apiTab = await techUi.openApiTab();
    await apiTab.removePartnerIfPresent(env.partnerName); // SETUP (not a case step): known starting state
    await use(apiTab);
    await apiTab.removePartnerIfPresent(env.partnerName).catch(() => undefined); // clean up what the spec created
  },

  freshPartner: async ({ freshApiTab }, use) => {
    const panel = await freshApiTab.addPartner(env.partnerName);
    await use(panel);
  },

  partnerApi: async ({ request, enforceBlockers }, use, testInfo) => {
    const client = new PartnerApiClient(request);
    await use(client);
    if (testInfo.status !== testInfo.expectedStatus && client.calls.length) {
      await testInfo.attach('api-evidence', { body: client.evidence(), contentType: 'text/plain' });
    }
  },

  testData: async ({ enforceBlockers }, use) => use(new UnimplementedTestData()),
});

export { expect };
