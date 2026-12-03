import { expect, type Locator, type Page } from '@playwright/test';

/**
 * The Partner API documentation at /swagger/ui/index (Swagger UI 5, title "Pomodo Partner API"), opened from
 * Tech User Config Options > API > View the Partner API documentation. Observed on QA on 2026-12-03.
 * Swagger UI renders no labels or roles for most controls, so its own CSS classes and ids are used.
 */
export class SwaggerDocsPage {
  /** The page heading "Pomodo Partner API". */
  readonly heading: Locator;
  /** The "Read-only" badge of the banner ("Partner API · Read-only · v1"). */
  readonly readOnlyBadge: Locator;
  /** The API description above the operations (X-Api-Key, HTTPS, rate limit). */
  readonly info: Locator;
  /** The options of the Schemes select. */
  readonly schemeOptions: Locator;
  /** The "No parameters" note of the expanded operation. */
  readonly noParametersMessage: Locator;
  /** The Authorize button at the top; class `locked` once a key is set, `unlocked` otherwise. */
  readonly authorizeButton: Locator;
  /** The "Available authorizations" dialog. */
  readonly authDialog: Locator;
  /** The value field of the ApiKey authorization. */
  readonly authValueInput: Locator;
  /** Authorize button inside the dialog (applies the value). */
  readonly authApplyButton: Locator;
  /** Logout button inside the dialog (shown once authorized; aria-label "Remove authorization"). */
  readonly authLogoutButton: Locator;
  /** Close button of the dialog. */
  readonly authCloseButton: Locator;
  /** The GET /api/v1/partners/inventory operation block. */
  readonly inventoryOperation: Locator;
  /** The summary row that expands the operation. */
  readonly inventoryOperationToggle: Locator;
  /** Status codes of the documented responses of the operation. */
  readonly documentedResponseCodes: Locator;
  /** The Response content type select of the operation. */
  readonly responseContentType: Locator;
  /** The options of the Response content type select. */
  readonly responseContentTypeOptions: Locator;
  /** Execute button of the operation (Try it out is on by default on this page). */
  readonly executeButton: Locator;
  /** Clear button that removes the last live response. */
  readonly clearButton: Locator;
  /** Status code of the live (executed) response. */
  readonly liveStatus: Locator;
  /** Body of the live response. */
  readonly liveBody: Locator;
  /** Request URL of the executed request. */
  readonly requestUrl: Locator;
  /** The curl command of the executed request. */
  readonly curlCommand: Locator;
  /** The Models section toggle. */
  readonly modelsToggle: Locator;
  /** Model entries of the Models section (id `model-<name>`). */
  readonly models: Locator;

  /**
   * Creates the page object.
   * @param page - The documentation tab.
   */
  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Pomodo Partner API' });
    this.readOnlyBadge = page.getByText('Read-only').first();
    this.info = page.locator('.information-container');
    this.schemeOptions = page.locator('.schemes select option');
    this.authorizeButton = page.locator('.auth-wrapper button.authorize');
    this.authDialog = page.locator('.modal-ux');
    this.authValueInput = this.authDialog.locator('input');
    this.authApplyButton = this.authDialog.locator('button.authorize');
    this.authLogoutButton = this.authDialog.getByRole('button', { name: 'Remove authorization' });
    this.authCloseButton = this.authDialog.locator('button.btn-done');
    this.inventoryOperation = page.locator('#operations-Inventory-PartnerInventory_GetInventory');
    this.inventoryOperationToggle = this.inventoryOperation.locator('.opblock-summary-control');
    this.noParametersMessage = this.inventoryOperation.getByText('No parameters');
    this.documentedResponseCodes = this.inventoryOperation
      .locator('.responses-wrapper .responses-table')
      .first()
      .locator('tbody > tr.response > td.response-col_status');
    this.responseContentType = this.inventoryOperation.getByLabel('Response content type');
    this.responseContentTypeOptions = this.responseContentType.locator('option');
    this.executeButton = this.inventoryOperation.getByRole('button', { name: 'Execute' });
    this.clearButton = this.inventoryOperation.getByRole('button', { name: 'Clear' });
    this.liveStatus = this.inventoryOperation.locator('.live-responses-table tbody .response-col_status');
    this.liveBody = this.inventoryOperation.locator('.live-responses-table tbody .response-col_description .microlight').first();
    this.requestUrl = this.inventoryOperation.locator('.request-url pre');
    this.curlCommand = this.inventoryOperation.locator('.curl-command');
    this.modelsToggle = page.locator('.models-control');
    this.models = page.locator('.models .model-container');
  }

  /** Waits until the specification has been rendered. */
  async waitUntilLoaded(): Promise<void> {
    await expect(this.heading).toBeVisible();
    await expect(this.inventoryOperation).toBeVisible();
  }

  /** Expands GET /api/v1/partners/inventory. */
  async expandInventoryOperation(): Promise<void> {
    await this.inventoryOperationToggle.click();
    await expect(this.executeButton).toBeVisible();
  }

  /**
   * Opens the Authorize dialog, enters a key and applies it (logs out first when a key is set), then closes the dialog.
   * @param apiKey - Key to send in the X-Api-Key header (never printed).
   */
  async authorize(apiKey: string): Promise<void> {
    await this.authorizeButton.click();
    if (await this.authLogoutButton.isVisible()) await this.authLogoutButton.click();
    await this.authValueInput.fill(apiKey);
    await this.authApplyButton.click();
    await expect(this.authLogoutButton).toBeVisible();
    await this.authCloseButton.click();
    await expect(this.authDialog).toBeHidden();
  }

  /** Opens the Authorize dialog, logs out and closes it. */
  async logout(): Promise<void> {
    await this.authorizeButton.click();
    if (await this.authLogoutButton.isVisible()) await this.authLogoutButton.click();
    await this.authCloseButton.click();
    await expect(this.authDialog).toBeHidden();
  }

  /** Clears the last live response (when there is one), clicks Execute and waits for the new response. */
  async execute(): Promise<void> {
    if (await this.clearButton.isVisible()) await this.clearButton.click();
    await this.executeButton.click();
    await expect(this.liveStatus).toBeVisible({ timeout: 60_000 });
  }
}
