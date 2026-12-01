// @tc 57-PAI-PRF-01
// Single store with about 5,000 products responds in under 5 seconds. Needs API_KEY_5000 (TD-01).
// Q-09 (caching): repeated pulls may be served from cache; the first pull shows the real time.
import http from 'k6/http';
import { check } from 'k6';
import { INVENTORY_URL, TARGET_MS, params } from '../lib/config.js';
import { summaryFor } from '../lib/summary.js';

const TC = '57-PAI-PRF-01';
export const options = {
  vus: 1,
  iterations: 5,
  thresholds: {
    [`http_req_duration{tc:${TC}}`]: [`max<${TARGET_MS}`],
    [`checks{tc:${TC}}`]: ['rate==1'],
  },
};

/** One pull of the 5,000-product store. */
export default function () {
  const res = http.get(INVENTORY_URL, params(__ENV.API_KEY_5000 || __ENV.API_KEY, TC));
  check(
    res,
    {
      'status is 200': (r) => r.status === 200,
      'about 5000 products': (r) => r.json('products').length >= 4500,
    },
    { tc: TC },
  );
}

/**
 * Writes the per-case result file.
 * @param {Object} data - Summary data from k6.
 * @returns {Object} Console text and the JSON result file.
 */
export function handleSummary(data) {
  return summaryFor(TC, data);
}
