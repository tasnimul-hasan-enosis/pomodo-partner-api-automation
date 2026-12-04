/**
 * Creates the API keys of Test-Cases.md PRE-1 in the UI and writes them into .env without printing them.
 *
 * Retailer A is also the QA UI retailer (Tech User TECH_SUPPORT), so the UI cases that remove City Hive revoke its keys,
 * and 65-PAI-TAB-09 needs a location with no partner at all. Run the steps around those cases:
 *
 *   npx tsx scripts/provision-test-keys.ts city-hive   # City Hive on retailer A: API_KEY_REVOKED, API_KEY_A, API_KEY_5000
 *   npx tsx scripts/provision-test-keys.ts extras      # dedicated QA partners on retailer A: 35-38, 59, 60, 61
 *   npx tsx scripts/provision-test-keys.ts retailer-b  # City Hive on retailer B (TECH_SUPPORT_B_USER): API_KEY_B
 *   npx tsx scripts/provision-test-keys.ts locations   # City Hive on both locations of the multi-location retailer:
 *                                                      # API_KEY_LOCATION_A, API_KEY_LOCATION_B (case 63)
 *   npx tsx scripts/provision-test-keys.ts remove-extras  # removes the dedicated QA partners (before 65-PAI-TAB-09)
 *
 * Several steps can be given at once. Every step removes its partners first, so it can be run again.
 */
import fs from 'fs';
import path from 'path';
import { chromium, type Page } from '@playwright/test';
import type { PartnerPanel } from '../src/components/PartnerPanel';
import { env } from '../src/config/env';
import { LoginPage } from '../src/pages/LoginPage';
import { TechUserConfigPage } from '../src/pages/TechUserConfigPage';

const ENV_FILE = path.resolve(__dirname, '../.env');

/** Dedicated partners on retailer A. Names carry the QA suffix (Test-Cases.md, Prerequisite Test Data). */
const EXTRAS = {
  disabled: 'Partner Disabled QA',
  noInventory: 'Partner No Inventory QA',
  rateLimit: 'Partner Rate Limit QA',
  load: ['Partner Load 1 QA', 'Partner Load 2 QA', 'Partner Load 3 QA', 'Partner Load 4 QA', 'Partner Load 5 QA'],
};

/**
 * Replaces (or appends) variables in .env, keeping every other line as it is.
 * @param values - Variable names and their new values.
 */
function writeEnv(values: Record<string, string>): void {
  let text = fs.readFileSync(ENV_FILE, 'utf8');
  for (const [name, value] of Object.entries(values)) {
    const line = new RegExp(`^${name}=.*$`, 'm');
    text = line.test(text) ? text.replace(line, `${name}=${value}`) : `${text.replace(/\s*$/, '')}\n${name}=${value}\n`;
    process.env[name] = value;
  }
  fs.writeFileSync(ENV_FILE, text);
  console.log(`.env updated: ${Object.keys(values).join(', ')} (values not shown)`);
}

/**
 * Adds a partner (after removing an old one of the same name), sets its status and Inventory endpoint, and generates a key.
 * @param page - Signed-in page of a Tech User.
 * @param name - Partner name.
 * @param enabled - API Status after the key is generated.
 * @param inventory - Whether the Inventory endpoint stays selected.
 * @returns The panel and its readable key.
 */
async function freshPartnerWithKey(
  page: Page,
  name: string,
  enabled: boolean,
  inventory: boolean,
): Promise<{ panel: PartnerPanel; key: string }> {
  const apiTab = await new TechUserConfigPage(page).openApiTab();
  await apiTab.removePartnerIfPresent(name);
  const panel = await apiTab.addPartner(name);
  await panel.setEnabled(true);
  await panel.setEndpoint('Inventory', true);
  await panel.generateKey();
  const key = await panel.revealKey();
  await panel.hideKey();
  await panel.setEndpoint('Inventory', inventory);
  await panel.setEnabled(enabled);
  return { panel, key };
}

/**
 * Signs in a Tech User on a new page.
 * @param browser - The browser to open the page in.
 * @param user - Credentials of the Tech User.
 * @param user.username - E-mail address.
 * @param user.password - Password (never printed).
 * @returns The signed-in page.
 * @throws Error when the credentials are missing in .env.
 */
async function signIn(browser: import('@playwright/test').Browser, user: { username: string; password: string }): Promise<Page> {
  if (!user.username || !user.password) throw new Error('Tech User credentials are missing in .env');
  const ctx = await browser.newContext({ baseURL: env.baseUrl, ignoreHTTPSErrors: true, viewport: { width: 1600, height: 1000 } });
  const page = await ctx.newPage();
  await new LoginPage(page).loginAs(user.username, user.password);
  return page;
}

/**
 * City Hive on retailer A: one key that is revoked (API_KEY_REVOKED), then the active key (API_KEY_A, API_KEY_5000).
 * @param page - Signed-in page of the retailer A Tech User.
 */
async function cityHive(page: Page): Promise<void> {
  const { panel, key: revoked } = await freshPartnerWithKey(page, env.partnerName, true, true);
  await panel.revoke(true);
  await panel.generateKey();
  const active = await panel.revealKey();
  await panel.hideKey();
  writeEnv({ API_KEY_REVOKED: revoked, API_KEY_A: active, API_KEY_5000: active });
}

/**
 * The dedicated partners of retailer A for the access, rate-limit and load cases.
 * @param page - Signed-in page of the retailer A Tech User.
 */
async function extras(page: Page): Promise<void> {
  const disabled = await freshPartnerWithKey(page, EXTRAS.disabled, false, true);
  const noInventory = await freshPartnerWithKey(page, EXTRAS.noInventory, true, false);
  const rateLimit = await freshPartnerWithKey(page, EXTRAS.rateLimit, true, true);
  const load: string[] = [];
  for (const name of EXTRAS.load) load.push((await freshPartnerWithKey(page, name, true, true)).key);
  writeEnv({
    API_KEY_PARTNER_DISABLED: disabled.key,
    API_KEY_ENDPOINT_DISABLED: noInventory.key,
    API_KEY_RATE_LIMIT: rateLimit.key,
    API_KEYS: load.join(','),
  });
}

/**
 * Removes the dedicated partners of retailer A (their keys stop working).
 * @param page - Signed-in page of the retailer A Tech User.
 */
async function removeExtras(page: Page): Promise<void> {
  const apiTab = await new TechUserConfigPage(page).openApiTab();
  for (const name of [EXTRAS.disabled, EXTRAS.noInventory, EXTRAS.rateLimit, ...EXTRAS.load]) await apiTab.removePartnerIfPresent(name);
  console.log('Dedicated QA partners removed from retailer A');
}

/**
 * City Hive on retailer B (API_KEY_B, case 40).
 * @param page - Signed-in page of the retailer B Tech User.
 */
async function retailerB(page: Page): Promise<void> {
  const { key } = await freshPartnerWithKey(page, env.partnerName, true, true);
  writeEnv({ API_KEY_B: key });
}

/**
 * City Hive on both locations of the multi-location retailer (case 63). Each location is signed in with its own Tech User.
 * @param browser - The browser to open the pages in.
 */
async function locations(browser: import('@playwright/test').Browser): Promise<void> {
  const a = await freshPartnerWithKey(await signIn(browser, env.users.techLocationA), env.partnerName, true, true);
  const b = await freshPartnerWithKey(await signIn(browser, env.users.techLocationB), env.partnerName, true, true);
  writeEnv({ API_KEY_LOCATION_A: a.key, API_KEY_LOCATION_B: b.key });
}

(async () => {
  const steps = process.argv.slice(2);
  const known = ['city-hive', 'extras', 'remove-extras', 'retailer-b', 'locations'];
  if (!steps.length || steps.some((s) => !known.includes(s))) throw new Error(`Give one or more steps: ${known.join(', ')}`);
  const browser = await chromium.launch();
  try {
    if (steps.some((s) => s !== 'retailer-b' && s !== 'locations')) {
      const page = await signIn(browser, env.users.tech);
      if (steps.includes('remove-extras')) await removeExtras(page);
      if (steps.includes('city-hive')) await cityHive(page);
      if (steps.includes('extras')) await extras(page);
    }
    if (steps.includes('retailer-b')) await retailerB(await signIn(browser, env.users.techB));
    if (steps.includes('locations')) await locations(browser);
  } finally {
    await browser.close();
  }
})().catch((e: Error) => {
  console.error(e.message.split('\n')[0]);
  process.exit(1);
});
