// @tc 61-PAI-PRF-05
// Scaling run: run this script three times with STORES=10, STORES=50 and STORES=100 and compare the results.
//   STORES=100         number of virtual stores (set 10, 50, 100 per run) (keys are reused when API_KEYS has fewer)
//   SPREAD_SECONDS=0   0 = everybody at once (worst case); above 0 = random start inside that window.
// Thresholds below are the 5 second target; the CPU and bandwidth limits are pending Q-14 (Azure Monitor).
import http from 'k6/http';
import { check, sleep } from 'k6';
import { INVENTORY_URL, TARGET_MS, keyList, params } from '../lib/config.js';
import { summaryFor } from '../lib/summary.js';

const TC = '61-PAI-PRF-05';
const STORES = Number(__ENV.STORES || 100);
const SPREAD = Number(__ENV.SPREAD_SECONDS || 0);
const keys = keyList();

export const options = {
  scenarios: {
    stores: { executor: 'per-vu-iterations', vus: STORES, iterations: 1, maxDuration: '10m' },
  },
  thresholds: {
    [`http_req_failed{tc:${TC}}`]: ['rate<0.01'],
    [`http_req_duration{tc:${TC}}`]: [`p(95)<${TARGET_MS}`],
  },
};

/** Stops the run early when no API keys are configured. */
export function setup() {
  if (!keys.length) throw new Error('API_KEYS is empty: provide at least one key (comma separated).');
}

/** One store pulls its inventory once. */
export default function () {
  if (SPREAD > 0) sleep(Math.random() * SPREAD);
  const key = keys[(__VU - 1) % keys.length];
  const res = http.get(INVENTORY_URL, params(key, TC, { stores: String(STORES) }));
  check(res, { 'status is 200': (r) => r.status === 200 });
}

/**
 * Writes the per-case result file.
 * @param {Object} data - Summary data from k6.
 * @returns {Object} Console text and the JSON result file.
 */
export function handleSummary(data) {
  return summaryFor(TC, data);
}
