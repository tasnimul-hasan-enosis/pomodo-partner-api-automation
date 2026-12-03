// @tc 58-PAI-PRF-02
// Compressed 5,000-product payload stays under 1 MB. Needs API_KEY_5000 (TD-01).
// Run through `npm run test:perf` (it creates artifacts/test-results/k6/ for the result file; k6 does not).
import http from 'k6/http';
import { check } from 'k6';
import { Trend } from 'k6/metrics';
import { INVENTORY_URL, QA_OPTIONS, params } from '../lib/config.js';
import { summaryFor } from '../lib/summary.js';

const TC = '58-PAI-PRF-02';
const wireBytes = new Trend('inventory_wire_bytes');
export const options = {
  ...QA_OPTIONS,
  vus: 1,
  iterations: 3,
  thresholds: {
    // Content-Length must be present (min>0) and under 1 MB. When the server streams chunked
    // responses there is no Content-Length: the threshold fails on purpose -> verify the size manually.
    [`inventory_wire_bytes{tc:${TC}}`]: ['min>0', 'max<1048576'],
    [`checks{tc:${TC}}`]: ['rate==1'],
  },
};

/**
 * Stops the run when the 5,000-product store key is missing, so another store is never measured by mistake.
 * @returns {void}
 * @throws {Error} When API_KEY_5000 is empty.
 */
export function setup() {
  if (!__ENV.API_KEY_5000) throw new Error('API_KEY_5000 is empty: set the key of the 5,000-product store (TD-01).');
}

/** One pull; records the response size and checks gzip. */
export default function () {
  const res = http.get(INVENTORY_URL, params(__ENV.API_KEY_5000, TC));
  check(
    res,
    {
      'status is 200': (r) => r.status === 200,
      'gzip encoded': (r) => r.headers['Content-Encoding'] === 'gzip',
    },
    { tc: TC },
  );
  const len = Number(res.headers['Content-Length']);
  if (len) wireBytes.add(len, { tc: TC });
}

/**
 * Writes the per-case result file.
 * @param {Object} data - Summary data from k6.
 * @returns {Object} Console text and the JSON result file.
 */
export function handleSummary(data) {
  return summaryFor(TC, data);
}
