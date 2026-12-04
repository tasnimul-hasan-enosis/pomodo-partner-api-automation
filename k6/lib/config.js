// Shared k6 configuration. Run from the repo root (use `npm run test:perf`) so report paths resolve.

/** Endpoint path confirmed in Q-01. */
export const INVENTORY_PATH = '/api/v1/partners/inventory';

/**
 * Reduces API_BASE_URL to the API host. API_BASE_URL is a host (".env.example"), but it is easy to paste the full
 * endpoint URL; appending the path again would request it twice (404). Mirrors apiHostOf() in src/config/env.ts.
 * @param {string} url - API_BASE_URL as configured.
 * @returns {string} The URL without trailing slashes and without a trailing inventory endpoint path.
 */
export function apiHostOf(url) {
  const trimmed = url.replace(/\/+$/, '');
  return trimmed.toLowerCase().endsWith(INVENTORY_PATH) ? trimmed.slice(0, -INVENTORY_PATH.length) : trimmed;
}

export const BASE_URL = apiHostOf(__ENV.API_BASE_URL || 'https://qa.pomodocloud.com');
export const INVENTORY_URL = `${BASE_URL}${INVENTORY_PATH}`;
/** Response-time target from the requirements: under 5 seconds. */
export const TARGET_MS = 5000;

/**
 * Options every script spreads into its `options`. QA only: the QA host's TLS certificate is expired / has a
 * mismatched name, so certificate checks are skipped like Playwright's `ignoreHTTPSErrors` (playwright.config.ts).
 * Remove once the certificate is reissued. `summaryTrendStats` adds p(99) to the exported summary, so the p99 load
 * target (Q-14) is reported as a value instead of "between p95 and max".
 */
export const QA_OPTIONS = {
  insecureSkipTLSVerify: true,
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
};

/**
 * Q-14 industry-standard latency targets (no client numbers): p95 under 2 s, p99 under 5 s. Since 2026-12-04 they are
 * reference values only, not k6 thresholds: BUG-007 is Ignored / Accepted Baseline (No Client Threshold Defined). The
 * developers state the response is retailer specific and already optimized as far as the current application allows.
 */
export const Q14_TARGET_MS = { p95: 2000, p99: 5000 };

/**
 * Accepted QA latency baseline of the 50/100-store load runs (60, 61), set on 2026-12-04 from the BUG-007 re-test
 * (retailer A alone at 100 stores: p95 10.8 s; four retailers at 100 stores: p95 14.0 s, p99 16.9 s). It is a
 * regression guard: a run slower than this is worse than the accepted Phase 1 state and must be reported.
 */
export const LOAD_BASELINE_MS = { p95: 15000, p99: 20000 };

/**
 * Thresholds of the 50/100-store load runs (60, 61), applied to the metrics tagged with the case ID: the accepted QA
 * baseline for latency (LOAD_BASELINE_MS), and the unchanged Q-14 reliability thresholds.
 * @param {string} tc - Test case ID used as the `tc` tag.
 * @returns {Object} k6 thresholds: p95 < 15 s, p99 < 20 s, under 1% failed requests, over 99% passed checks.
 */
export function loadThresholds(tc) {
  return {
    [`http_req_duration{tc:${tc}}`]: [`p(95)<${LOAD_BASELINE_MS.p95}`, `p(99)<${LOAD_BASELINE_MS.p99}`],
    [`http_req_failed{tc:${tc}}`]: ['rate<0.01'],
    [`checks{tc:${tc}}`]: ['rate>0.99'],
  };
}

/**
 * Builds the request parameters for one inventory call.
 * @param {string} apiKey - API key sent in the X-Api-Key header.
 * @param {string} tc - Test case ID; it tags the request so thresholds can be matched to the case.
 * @param {Object} [extraTags] - Additional tags (optional; default: none).
 * @returns {Object} k6 request parameters (headers, tags, 60 second timeout).
 */
export function params(apiKey, tc, extraTags) {
  return {
    headers: { 'X-Api-Key': apiKey, 'Accept-Encoding': 'gzip' },
    tags: Object.assign({ tc: tc }, extraTags || {}),
    timeout: '60s',
  };
}

/**
 * Reads the list of API keys (one per simulated store) from the API_KEYS variable.
 * @returns {string[]} The keys; empty when API_KEYS is not set.
 */
export function keyList() {
  return (__ENV.API_KEYS || '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);
}
