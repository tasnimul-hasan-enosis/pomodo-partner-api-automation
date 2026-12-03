// @tc 62-PAI-PRF-06
// Smoke: 1 virtual user performs 5 pulls with a valid key.
import http from 'k6/http';
import { check, sleep } from 'k6';
import { INVENTORY_URL, QA_OPTIONS, TARGET_MS, params } from '../lib/config.js';
import { summaryFor } from '../lib/summary.js';

const TC = '62-PAI-PRF-06';
export const options = {
  ...QA_OPTIONS,
  vus: 1,
  iterations: 5,
  thresholds: {
    [`http_req_failed{tc:${TC}}`]: ['rate<0.01'],
    [`http_req_duration{tc:${TC}}`]: [`p(95)<${TARGET_MS}`],
  },
};

/** One pull followed by a one second pause. */
export default function () {
  const res = http.get(INVENTORY_URL, params(__ENV.API_KEY, TC));
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(1);
}

/**
 * Writes the per-case result file.
 * @param {Object} data - Summary data from k6.
 * @returns {Object} Console text and the JSON result file.
 */
export function handleSummary(data) {
  return summaryFor(TC, data);
}
