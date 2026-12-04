import fs from 'fs';
import path from 'path';
import { test as base, expect, type BrowserContext, type Page, type TestInfo } from '@playwright/test';
import { PartnerApiClient } from '../api/PartnerApiClient';
import type { ApiTab } from '../components/ApiTab';
import type { PartnerPanel } from '../components/PartnerPanel';
import { env } from '../config/env';
import { BuyDownPage } from '../pages/BuyDownPage';
import { CompanyDetailsPage } from '../pages/CompanyDetailsPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';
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
  /** Tech User Config Options page object on the Non-Tech User's page (for access checks). */
  techConfigAsNonTech: TechUserConfigPage;
  /** API tab opened with NO City Hive partner present; any partner left behind is removed after the test. */
  freshApiTab: ApiTab;
  /** A new, clean City Hive panel (Enabled off, no key); removed after the test. */
  freshPartner: PartnerPanel;
  /** Names of extra partners a test adds; after the test the API tab is reloaded (old messages gone) and each is removed. */
  tempPartners: string[];
  /** Inventory > Products > product page on the Tech User's page; every change made through it is undone after the test. */
  productUi: ProductDetailsPage;
  /** Inventory > Buy Down/Price Changes on the Tech User's page; every buy down created through it is removed after the test. */
  buyDownUi: BuyDownPage;
  /** Typed client of the Partner API; attaches the request/response evidence to a failed test. */
  partnerApi: PartnerApiClient;
  /** Test-data provider for what the web portal cannot do (sale scheduling, commitments); placeholder. */
  testData: TestDataProvider;
};

/** Viewport of the role contexts (also the size of their videos). */
const ROLE_VIEWPORT = { width: 1600, height: 1000 };

/**
 * Reads the video mode of the running project (the `video` option of playwright.config.ts).
 * @param testInfo - Info of the running test.
 * @returns The mode, for example 'retain-on-failure'; 'off' when not set.
 */
function videoMode(testInfo: TestInfo): string {
  const video = testInfo.project.use.video;
  return (typeof video === 'object' ? video.mode : video) ?? 'off';
}

/**
 * Folder that receives the videos of one role context during the running test.
 * @param testInfo - Info of the running test.
 * @param role - Role of the context, so a test using both roles keeps the videos apart.
 * @returns Absolute folder path inside the test's output folder.
 */
function videoDir(testInfo: TestInfo, role: 'tech' | 'nonTech'): string {
  return testInfo.outputPath(`videos-${role}`);
}

/**
 * Options of the role contexts. browser.newContext() does not inherit the config's use options, so the base URL,
 * the QA-only certificate exception and video recording are repeated here (see playwright.config.ts).
 * @param role - Role whose saved session is used.
 * @param testInfo - Info of the running test; decides whether and where videos are recorded.
 * @returns The context options.
 */
function roleContext(role: 'tech' | 'nonTech', testInfo: TestInfo) {
  return {
    storageState: env.authState[role],
    baseURL: env.baseUrl,
    ignoreHTTPSErrors: true,
    permissions: ['clipboard-read', 'clipboard-write'],
    viewport: ROLE_VIEWPORT,
    ...(videoMode(testInfo) === 'off' ? {} : { recordVideo: { dir: videoDir(testInfo, role), size: ROLE_VIEWPORT } }),
  };
}

/**
 * Closes a role context and handles its videos (every page, popups included) like Playwright does for its own
 * pages: attached as "video" when the mode is 'on' or the test failed, otherwise deleted.
 * @param ctx - The role context to close.
 * @param role - Role of the context (selects its video folder).
 * @param testInfo - Info of the running test.
 */
async function closeRoleContext(ctx: BrowserContext, role: 'tech' | 'nonTech', testInfo: TestInfo): Promise<void> {
  await ctx.close(); // video files are complete only after the context is closed
  const dir = videoDir(testInfo, role);
  if (!fs.existsSync(dir)) return;
  const failed = testInfo.status !== testInfo.expectedStatus;
  if (videoMode(testInfo) === 'on' || failed) {
    // attach() copies each file into the test's attachments, so the folder is removed afterwards to avoid duplicates
    for (const name of fs.readdirSync(dir)) await testInfo.attach('video', { path: path.join(dir, name), contentType: 'video/webm' });
  }
  await fs.promises.rm(dir, { recursive: true, force: true });
}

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

  techPage: async ({ browser, enforceBlockers }, use, testInfo) => {
    const ctx = await browser.newContext(roleContext('tech', testInfo));
    await use(await ctx.newPage());
    await closeRoleContext(ctx, 'tech', testInfo);
  },
  nonTechPage: async ({ browser, enforceBlockers }, use, testInfo) => {
    const ctx = await browser.newContext(roleContext('nonTech', testInfo));
    await use(await ctx.newPage());
    await closeRoleContext(ctx, 'nonTech', testInfo);
  },

  techUi: async ({ techPage }, use) => use(new TechUserConfigPage(techPage)),
  nonTechUi: async ({ nonTechPage }, use) => use(new CompanyDetailsPage(nonTechPage)),
  techConfigAsNonTech: async ({ nonTechPage }, use) => use(new TechUserConfigPage(nonTechPage)),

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

  tempPartners: async ({ techUi }, use) => {
    const names: string[] = [];
    await use(names);
    if (!names.length) return;
    const apiTab = await techUi.reloadApiTab();
    for (const name of names) await apiTab.removePartnerIfPresent(name).catch(() => undefined);
  },

  productUi: async ({ techPage }, use) => {
    const productUi = new ProductDetailsPage(techPage);
    await use(productUi);
    await productUi.restoreChanges(); // restore the original product values, also when the test failed
  },

  buyDownUi: async ({ techPage }, use) => {
    const buyDownUi = new BuyDownPage(techPage);
    await use(buyDownUi);
    await buyDownUi.restoreChanges(); // end any sale the test left active, also when the test failed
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
