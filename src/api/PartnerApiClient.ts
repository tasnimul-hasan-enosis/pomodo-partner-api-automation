import type { APIRequestContext } from '@playwright/test';
import { env } from '../config/env';

export interface InventoryCallOptions {
  /** API key for the X-Api-Key header. null or undefined = send no key on purpose. An empty string is a setup error. */
  apiKey?: string | null;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  query?: Record<string, string | number>;
  /** Path to call instead of the inventory endpoint. */
  path?: string;
  /** Base URL to call instead of the configured API host (for example the http:// variant). */
  baseUrl?: string;
  /** Maximum redirects to follow (default: Playwright's default; 0 shows a redirect response itself). */
  maxRedirects?: number;
  /** Request body as text, for example for a POST or PUT that the read-only endpoint must refuse. */
  data?: string;
}

export interface InventoryCallResult<T = any> {
  status: number;
  headers: Record<string, string>;
  body: T;
  durationMs: number;
}

/** What was sent and received by one call; attached to a failed test as evidence (secrets hidden). */
export interface CallRecord {
  request: string;
  response: string;
}

/**
 * Hides the values of a Set-Cookie header (session cookies must never reach evidence files); names and attributes stay.
 * @param header - The Set-Cookie header value; several cookies are separated by new lines.
 * @returns The header with every cookie value replaced by "<redacted>", for example "ASP.NET_SessionId=<redacted>; path=/".
 */
export function redactCookies(header: string): string {
  return header
    .split('\n')
    .map((cookie) => cookie.replace(/^(\s*[^=;\s]+)=[^;]*/, '$1=<redacted>'))
    .join('\n');
}

/**
 * Hides most of a secret value.
 * @param value - The secret, for example an API key.
 * @returns The first four characters followed by "(redacted)", or "***" for short values.
 */
export function redact(value: string): string {
  return value.length > 8 ? `${value.slice(0, 4)}…(redacted)` : '***';
}

/**
 * Typed client of the Partner API for Playwright specs (API cases and the UI-to-API flows).
 * Every call is recorded so a failed test can show the exact request and response.
 */
export class PartnerApiClient {
  /** Calls made so far, oldest first. */
  readonly calls: CallRecord[] = [];

  /**
   * Creates the client.
   * @param request - Playwright request context used to send the HTTP calls.
   */
  constructor(private readonly request: APIRequestContext) {}

  /**
   * Calls the inventory endpoint.
   * @param opts - Key, method, headers, query, body, path, base URL or redirect limit (all optional; default: GET without a key).
   * @returns Status, lower-case headers, parsed body (text when not JSON) and duration in milliseconds.
   * @throws Error when apiKey is an empty string (a missing value in .env), so setup mistakes are not mistaken for 401 results.
   */
  async getInventory<T = any>(opts: InventoryCallOptions = {}): Promise<InventoryCallResult<T>> {
    if (opts.apiKey === '') throw new Error('The API key is empty: set it in .env (see .env.example), or pass null to send no key.');

    const url = `${opts.baseUrl ?? env.apiBaseUrl}${opts.path ?? env.inventoryPath}`;
    const headers = { ...(opts.apiKey ? { 'X-Api-Key': opts.apiKey } : {}), ...opts.headers };
    const started = Date.now();
    const res = await this.request.fetch(url, {
      method: opts.method ?? 'GET',
      headers,
      params: opts.query,
      maxRedirects: opts.maxRedirects,
      data: opts.data,
      failOnStatusCode: false,
    });
    const durationMs = Date.now() - started;
    const text = await res.text();
    let body: any = text;
    try {
      body = JSON.parse(text);
    } catch {
      /* a body that is not JSON is returned as text */
    }

    const shownQuery = Object.entries(opts.query ?? {})
      .map(([k, v]) => `${k}=${/key/i.test(k) ? redact(String(v)) : v}`)
      .join('&');
    const shownHeaders = Object.entries(headers).map(([k, v]) => `${k}: ${/api-?key|authorization/i.test(k) ? redact(String(v)) : v}`);
    this.calls.push({
      request: [`${opts.method ?? 'GET'} ${url}${shownQuery ? `?${shownQuery}` : ''}`, ...shownHeaders].join('\n'),
      response: [
        `HTTP ${res.status()} ${res.statusText()} (${durationMs} ms)`,
        ...Object.entries(res.headers()).map(([k, v]) => `${k}: ${/^set-cookie$/i.test(k) ? redactCookies(v) : v}`),
        '',
        text.length > 3000 ? `${text.slice(0, 3000)}\n…(truncated, ${text.length} characters)` : text,
      ].join('\n'),
    });
    return { status: res.status(), headers: res.headers(), body, durationMs };
  }

  /**
   * Formats all recorded calls for a bug report.
   * @returns Plain text with one request/response pair per call; empty when nothing was called.
   */
  evidence(): string {
    return this.calls.map((c, i) => `--- Call ${i + 1} ---\n${c.request}\n\n${c.response}`).join('\n\n');
  }
}
