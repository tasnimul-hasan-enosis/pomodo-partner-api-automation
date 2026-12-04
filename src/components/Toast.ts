import { expect, type Locator, type Page } from '@playwright/test';

/**
 * The toastr notifications that Pomodo shows after an AJAX action, through its `poastr` wrapper.
 * Markup observed live on QA on 2026-12-03:
 * `<div id="toast-container" class="toast-middle-center" role="alert"><div class="toast toast-success">…
 * <div class="toast-message">Partner added.</div></div></div>`; failures use `toast toast-error` with the
 * server's message (for example "An unexpected error occurred while generating the API key.").
 */
export class Toast {
  /** The container that holds every visible toast. */
  readonly container: Locator;
  /** Any success toast. */
  readonly success: Locator;
  /** Any error toast. */
  readonly error: Locator;

  /**
   * Creates the component.
   * @param page - The Playwright page that shows the toasts.
   */
  constructor(page: Page) {
    this.container = page.locator('#toast-container');
    this.success = this.container.locator('.toast-success');
    this.error = this.container.locator('.toast-error');
  }

  /**
   * Finds a success toast with the given message.
   * @param text - The exact message, for example "Partner added.".
   * @returns The first matching toast.
   */
  successWith(text: string): Locator {
    return this.success.filter({ has: this.container.page().locator('.toast-message', { hasText: text }) }).first();
  }

  /**
   * Finds an error toast with the given message. toastr shows the newest toast first (default `newestOnTop`), so an
   * error is found by its text, not by position.
   * @param text - The message or part of it, for example "already exists for this location.".
   * @returns The first matching toast.
   */
  errorWith(text: string): Locator {
    return this.error.filter({ has: this.container.page().locator('.toast-message', { hasText: text }) }).first();
  }

  /**
   * Waits until a success toast with the given message is shown. When an error toast is shown instead, its text is
   * part of the failure message, so a server-side error is visible in the report.
   * @param text - The exact message, for example "Partner added.".
   */
  async expectSuccess(text: string): Promise<void> {
    const wanted = this.successWith(text);
    await expect(wanted.or(this.error.last()), `success message "${text}"`).toBeVisible();
    if (!(await wanted.isVisible())) {
      const shown = (
        await this.error
          .last()
          .locator('.toast-message')
          .innerText()
          .catch(() => '')
      ).trim();
      expect(shown, `success message "${text}" expected, but an error message was shown`).toBe(text);
    }
  }
}
