import type { Locator, Page } from '@playwright/test';
import { iconLabel } from './iconLabel';
import { PartnerPanelBase } from './PartnerPanelBase';
import { Toast } from './Toast';

/**
 * One read-only partner panel in Company Details > Web Info > API Info (container `.api-info-partner`, observed live
 * on QA on 2026-12-03). The status and endpoint buttons are disabled; with a key only Show/Hide and Copy can be
 * clicked (re-checked live on 2026-12-03 after the BUG-004 fix).
 */
export class ApiInfoPartnerPanel extends PartnerPanelBase {
  /** The Copy button. */
  readonly copyButton: Locator;
  /** The success and error messages. */
  readonly toast: Toast;

  /**
   * Creates the component.
   * @param page - The Playwright page that shows the panel.
   * @param partnerName - Name shown in the panel header, for example "City Hive".
   */
  constructor(page: Page, partnerName: string) {
    super(page, page.locator('#api-info .api-info-partner'), partnerName);
    this.copyButton = this.root.getByRole('button', { name: iconLabel('Copy') });
    this.toast = new Toast(page);
  }

  /** Clicks Copy and waits for the "API key copied to clipboard." message. */
  async copyKey(): Promise<void> {
    await this.copyButton.click();
    await this.toast.expectSuccess('API key copied to clipboard.');
  }
}
