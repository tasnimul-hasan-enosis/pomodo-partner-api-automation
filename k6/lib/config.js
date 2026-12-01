// Shared k6 configuration. Run from the repo root (use `npm run test:perf`) so report paths resolve.
export const BASE_URL = (__ENV.API_BASE_URL || 'https://qa.pomodocloud.com').replace(/\/+$/, '');
export const INVENTORY_URL = `${BASE_URL}/api/v1/partners/inventory`;
/** Response-time target from the requirements: under 5 seconds. */
export const TARGET_MS = 5000;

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
