import fs from 'fs';
import path from 'path';
import { test as setup } from '@playwright/test';
import { env } from '../../src/config/env';
import { LoginPage } from '../../src/pages/LoginPage';
import { loadBlockers } from '../../src/testcases/registry';

/**
 * Logs in once per role and stores the session in .auth/*.json.
 * Skipped (before any browser is launched) while the UI is not deployed (FEAT-UI)
 * or the role's credentials are missing from .env.
 */
const uiNotReady = (loadBlockers().blockers['FEAT-UI']?.status ?? 'open') === 'open';

for (const role of ['tech', 'nonTech'] as const) {
  const { username, password } = env.users[role];

  setup.describe(`[SETUP] ${role}`, () => {
    setup.skip(uiNotReady, 'Blocked by: FEAT-UI');
    const userVariable = role === 'tech' ? 'TECH_SUPPORT_USER' : 'NON_TECH_USER';
    setup.skip(!username || !password, `No ${userVariable} / QA_LOGIN_PASSWORD in .env`);

    setup(`authenticate ${role} user`, async ({ page }) => {
      await new LoginPage(page).loginAs(username, password);
      fs.mkdirSync(path.dirname(env.authState[role]), { recursive: true });
      await page.context().storageState({ path: env.authState[role] });
    });
  });
}
