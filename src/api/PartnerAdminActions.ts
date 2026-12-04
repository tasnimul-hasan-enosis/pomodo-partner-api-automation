import type { APIRequestContext } from '@playwright/test';

/** The JSON envelope every Tech User Config action answers with (observed live on QA on 2026-12-04). */
export interface ActionResult<T = unknown> {
  /** HTTP status of the answer. */
  status: number;
  /** True when the server carried out the action. */
  Success: boolean;
  /** The server's message, for example "You are not allowed to perform this action."; null on success. */
  Message: string | null;
  /** The created or changed record, when the action returns one. */
  Entity: T | null;
}

/** One partner as the partner-list action returns it (the key only masked). */
export interface ApiPartnerRecord {
  Id: number;
  PartnerName: string;
  Enabled: boolean;
  InventoryEndpointEnabled: boolean;
  HasKey: boolean;
}

/**
 * The server actions behind Tech User Config Options > API, sent directly with a signed-in session (the page's own
 * request context, so its cookies are used). Lets access cases check that the server enforces the rules the page
 * shows: a Non-Tech User is refused, and a request another web site sends is refused. Every action is a form post,
 * for example `POST /Configuration/AddApiPartner` with `partnerName=...` (observed live on QA on 2026-12-04).
 */
export class PartnerAdminActions {
  /**
   * Creates the helper.
   * @param request - Request context of a signed-in page (`page.request`), so the session cookies are sent.
   * @param headers - Extra headers for every request, for example a foreign `Origin` for a cross-site check.
   */
  constructor(
    private readonly request: APIRequestContext,
    private readonly headers: Record<string, string> = {},
  ) {}

  /**
   * Sends one action as a form post and reads its JSON envelope.
   * @param action - Action name under /Configuration/, for example "AddApiPartner".
   * @param form - Form fields of the action.
   * @returns The HTTP status with the envelope; a body that is not JSON gives Success false and the text as Message.
   */
  async send<T = unknown>(action: string, form: Record<string, string | number | boolean> = {}): Promise<ActionResult<T>> {
    const res = await this.request.post(`/Configuration/${action}`, { form, headers: this.headers, failOnStatusCode: false });
    const text = await res.text();
    try {
      const body = JSON.parse(text);
      return { status: res.status(), Success: body.Success === true, Message: body.Message ?? null, Entity: body.Entity ?? null };
    } catch {
      return { status: res.status(), Success: false, Message: text.slice(0, 300), Entity: null };
    }
  }

  /**
   * Lists the partners of the signed-in user's location.
   * @returns The partners (masked keys only).
   * @throws Error when the list cannot be read.
   */
  async partners(): Promise<ApiPartnerRecord[]> {
    const res = await this.send<ApiPartnerRecord[]>('GetApiPartners');
    if (!res.Success || !res.Entity) throw new Error(`GetApiPartners failed: HTTP ${res.status} ${res.Message ?? ''}`);
    return res.Entity;
  }

  /**
   * Finds the id of a partner by its exact name.
   * @param name - Partner name, for example "QA Access Check".
   * @returns The partner id.
   * @throws Error when the location has no partner of that name.
   */
  async partnerId(name: string): Promise<number> {
    const found = (await this.partners()).find((p) => p.PartnerName === name);
    if (!found) throw new Error(`No partner named "${name}" in this location`);
    return found.Id;
  }
}
