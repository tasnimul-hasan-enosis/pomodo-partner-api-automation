// @tc 90-PAI-PRF-07
// Rate limit per key: a burst of 70 requests exhausts API_KEY_RATE_LIMIT (429), a second active key of the same
// location (the first key of API_KEYS, "Partner Load 1 QA") still answers 200, and the throttled key answers 200 again
// once a full minute has passed. Run it LAST and at least one minute after 59-PAI-PRF-03 (same dedicated key).
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter } from 'k6/metrics';
import { INVENTORY_URL, QA_OPTIONS, keyList, params } from '../lib/config.js';
import { summaryFor } from '../lib/summary.js';

const TC = '90-PAI-PRF-07';
const BURST = 70;
const ok = new Counter('ok_responses');
const limited = new Counter('rate_limited_responses');

export const options = {
  ...QA_OPTIONS,
  scenarios: {
    isolation: { executor: 'per-vu-iterations', vus: 1, iterations: 1, maxDuration: '4m' },
  },
  thresholds: {
    [`ok_responses{tc:${TC}}`]: ['count<=60'],
    [`rate_limited_responses{tc:${TC}}`]: ['count>=1'],
    [`checks{tc:${TC}}`]: ['rate==1'],
  },
};

/**
 * Stops the run early when one of the two keys is missing or both are the same key.
 * @returns {{peerKey: string}} The second key of the location (first key of API_KEYS).
 * @throws {Error} When API_KEY_RATE_LIMIT or API_KEYS is empty, or the peer key equals the rate-limit key.
 */
export function setup() {
  if (!__ENV.API_KEY_RATE_LIMIT) throw new Error('API_KEY_RATE_LIMIT is empty: use the dedicated rate-limit key.');
  const peerKey = keyList()[0];
  if (!peerKey) throw new Error('API_KEYS is empty: its first key (Partner Load 1 QA) is the second key of the location.');
  if (peerKey === __ENV.API_KEY_RATE_LIMIT) throw new Error('The peer key must differ from API_KEY_RATE_LIMIT.');
  return { peerKey: peerKey };
}

/**
 * The case steps in order: burst, peer key, throttled key, wait one minute, throttled key again.
 * @param {{peerKey: string}} data - Data returned by setup().
 */
export default function (data) {
  // Step 1: Send 70 requests with API_KEY_RATE_LIMIT as fast as possible; no more than 60 are 200 and at least one is 429.
  const burst = http.batch(
    Array.from({ length: BURST }, () => ['GET', INVENTORY_URL, null, params(__ENV.API_KEY_RATE_LIMIT, TC, { step: 'burst' })]),
  );
  burst.forEach((res) => {
    if (res.status === 200) ok.add(1, { tc: TC });
    if (res.status === 429) limited.add(1, { tc: TC });
  });
  check(burst, { 'step 1: every burst answer is 200 or 429': (all) => all.every((r) => r.status === 200 || r.status === 429) }, { tc: TC });

  // Step 2: Right away, send one request with the second key of the same location; HTTP 200 (its own limit).
  const peer = http.get(INVENTORY_URL, params(data.peerKey, TC, { step: 'peer' }));
  check(peer, { 'step 2: the second key of the location answers 200': (r) => r.status === 200 }, { tc: TC });

  // Step 3: Right away, send one request with API_KEY_RATE_LIMIT; HTTP 429 (still limited).
  const still = http.get(INVENTORY_URL, params(__ENV.API_KEY_RATE_LIMIT, TC, { step: 'still-limited' }));
  check(still, { 'step 3: the throttled key still answers 429': (r) => r.status === 429 }, { tc: TC });

  // Step 4: Wait 61 seconds (a full window after the last request) and send one request with API_KEY_RATE_LIMIT; HTTP 200.
  sleep(61);
  const recovered = http.get(INVENTORY_URL, params(__ENV.API_KEY_RATE_LIMIT, TC, { step: 'recovered' }));
  check(recovered, { 'step 4: the throttled key answers 200 after one minute': (r) => r.status === 200 }, { tc: TC });
}

/**
 * Writes the per-case result file.
 * @param {Object} data - Summary data from k6.
 * @returns {Object} Console text and the JSON result file.
 */
export function handleSummary(data) {
  return summaryFor(TC, data);
}
