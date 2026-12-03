import { expect, type Locator, type Page } from '@playwright/test';
import { env } from '../config/env';
import { BasePage } from './BasePage';

/** The sign-in screen at LOGIN_PATH (/Account/Login on QA; labels observed on 2026-12-03). */
export class LoginPage extends BasePage {
  /** The "Welcome back" heading. */
  readonly heading: Locator;
  /** The Email Address field. */
  readonly emailInput: Locator;
  /** The Password field. */
  readonly passwordInput: Locator;
  /** The "Keep me logged in" checkbox. */
  readonly keepLoggedIn: Locator;
  /** The Log in button. */
  readonly loginButton: Locator;

  /**
   * Creates the login page object.
   * @param page - The Playwright page to use.
   */
  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Welcome back' });
    this.emailInput = page.getByLabel('Email Address');
    this.passwordInput = page.getByLabel('Password', { exact: true });
    this.keepLoggedIn = page.getByRole('checkbox', { name: 'Keep me logged in' });
    this.loginButton = page.getByRole('button', { name: 'Log in', exact: true });
  }

  /** Opens the login page. */
  async open(): Promise<void> {
    await this.goto(env.paths.login);
    await expect(this.heading).toBeVisible();
  }

  /**
   * Signs in on the application's own password page and waits until the user menu shows.
   * @param username - E-mail address of the QA alias.
   * @param password - Password of the QA alias (never printed or recorded).
   */
  async loginAs(username: string, password: string): Promise<void> {
    await this.open();
    await this.emailInput.fill(username);
    await this.passwordInput.fill(password);
    // The click waits for the post-login navigation. On a cold QA host the first load after sign-in took
    // over 15 s (run of 2026-12-03, page already signed in), so use the navigation timeout, not the action one.
    await this.loginButton.click({ timeout: 45_000 });
    await expect(this.userMenu).toBeVisible({ timeout: 30_000 });
  }
}
