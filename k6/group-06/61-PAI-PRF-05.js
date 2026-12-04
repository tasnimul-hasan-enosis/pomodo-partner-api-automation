// @tc 61-PAI-PRF-05
// Scaling run: run this script three times with STORES=10, STORES=50 and STORES=100 and compare the results.
//   STORES=100         number of virtual stores (set 10, 50, 100 per run) (keys are reused when API_KEYS has fewer)
//   SPREAD_SECONDS=0   0 = everybody at once (worst case); above 0 = random start inside that window.
// Thresholds: accepted QA baseline for latency, Q-14 for errors and checks (k6/lib/config.js loadThresholds; BUG-007). CPU and bandwidth are read in Azure Monitor for the cost estimate.
import http from 'k6/http';
import { check, sleep } from 'k6';
import { INVENTORY_URL, keyList, loadThresholds, params, QA_OPTIONS } from '../lib/config.js';
import { summaryFor } from '../lib/summary.js';

const TC = '61-PAI-PRF-05';
const STORES = Number(__ENV.STORES || 100);
const SPREAD = Number(__ENV.SPREAD_SECONDS || 0);
const keys = keyList();

export const options = {
  ...QA_OPTIONS,
  scenarios: {
    stores: { executor: 'per-vu-iterations', vus: STORES, iterations: 1, maxDuration: '10m' },
  },
  // Accepted QA baseline (BUG-007): p95 < 15 s, p99 < 20 s; Q-14: < 1% failed requests, > 99% passed checks.
  thresholds: loadThresholds(TC),
};

/**
 * Stops the run early when no API keys are configured.
 * @returns {void}
 * @throws {Error} When API_KEYS is empty.
 */
export function setup() {
  if (!keys.length) throw new Error('API_KEYS is empty: provide at least one key (comma separated).');
}

/** One store pulls its inventory once. */
export default function () {
  if (SPREAD > 0) sleep(Math.random() * SPREAD);
  const key = keys[(__VU - 1) % keys.length];
  const res = http.get(INVENTORY_URL, params(key, TC, { stores: String(STORES) }));
  check(res, { 'status is 200': (r) => r.status === 200 }, { tc: TC });
}

/**
 * Writes the per-case result file.
 * @param {Object} data - Summary data from k6.
 * @returns {Object} Console text and the JSON result file.
 */
export function handleSummary(data) {
  return summaryFor(TC, data);
}
