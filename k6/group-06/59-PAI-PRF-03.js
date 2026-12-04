// @tc 59-PAI-PRF-03
// Rate limit: 70 requests within about 30 seconds with ONE key => exactly 60 x 200 (the limit is 60, not lower) and at least one 429.
// Uses its OWN key (API_KEY_RATE_LIMIT): the burst blocks the key for a minute and would break the API cases that share API_KEY_A.
// The window type (fixed or sliding) is not specified; re-run if the burst crossed a window boundary.
import http from 'k6/http';
import { check } from 'k6';
import { Counter } from 'k6/metrics';
import { INVENTORY_URL, QA_OPTIONS, params } from '../lib/config.js';
import { summaryFor } from '../lib/summary.js';

const TC = '59-PAI-PRF-03';
const ok = new Counter('ok_responses');
const limited = new Counter('rate_limited_responses');

export const options = {
  ...QA_OPTIONS,
  scenarios: {
    burst: { executor: 'constant-arrival-rate', rate: 70, timeUnit: '30s', duration: '30s', preAllocatedVUs: 20, maxVUs: 40 },
  },
  thresholds: {
    // Exactly 60 successes: more means no limit at 60, fewer means a limit stricter than 60 per minute.
    [`ok_responses{tc:${TC}}`]: ['count<=60', 'count>=60'],
    [`rate_limited_responses{tc:${TC}}`]: ['count>=1'],
    // Every 429 has the {error:{code,message}} body.
    [`checks{tc:${TC}}`]: ['rate==1'],
  },
};

/**
 * Stops the run early when the dedicated rate-limit key is missing.
 * @returns {void}
 * @throws {Error} When API_KEY_RATE_LIMIT is empty.
 */
export function setup() {
  if (!__ENV.API_KEY_RATE_LIMIT) throw new Error('API_KEY_RATE_LIMIT is empty: use a dedicated key, not API_KEY_A.');
}

/**
 * Checks that an answer has the documented error body: a JSON object with non-empty error.code and error.message.
 * @param {Object} res - k6 response.
 * @returns {boolean} True for the {error:{code,message}} shape; false for any other body, also one that is not JSON.
 */
function hasErrorShape(res) {
  let body;
  try {
    body = JSON.parse(res.body);
  } catch {
    return false;
  }
  const error = body && body.error;
  return !!error && typeof error.code === 'string' && error.code !== '' && typeof error.message === 'string' && error.message !== '';
}

/** One request of the burst; counts 200 and 429 answers. */
export default function () {
  const res = http.get(INVENTORY_URL, params(__ENV.API_KEY_RATE_LIMIT, TC));
  if (res.status === 200) ok.add(1, { tc: TC });
  if (res.status === 429) {
    limited.add(1, { tc: TC });
    // Only the error shape is checked; the exact code and Retry-After wording are not specified (Q-12).
    check(res, { '429 has the {error:{code,message}} body': (r) => hasErrorShape(r) }, { tc: TC });
  }
}

/**
 * Writes the per-case result file.
 * @param {Object} data - Summary data from k6.
 * @returns {Object} Console text and the JSON result file.
 */
export function handleSummary(data) {
  return summaryFor(TC, data);
}
