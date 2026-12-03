import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.2/index.js';

/**
 * Converts the threshold results of tagged sub-metrics (for example http_req_duration{tc:57-PAI-PRF-01})
 * into per-test-case results in artifacts/test-results/k6/<script>.json. That file is read by
 * `npm run sync` and `npm run bugs:k6`.
 * @param {string} script - Name of the script (its test case ID); used for the output file name.
 * @param {Object} data - The summary data k6 passes to handleSummary.
 * @returns {Object} The k6 handleSummary result: console text plus the JSON file.
 */
export function summaryFor(script, data) {
  const byTc = {};
  Object.keys(data.metrics).forEach((name) => {
    const m = name.match(/\{tc:(\d{2}-[A-Z0-9]+-[A-Z0-9]+-\d{2})\}/);
    const metric = data.metrics[name];
    if (!m || !metric.thresholds) return;
    const tc = m[1];
    byTc[tc] = byTc[tc] || { tc: tc, passed: true, failures: [], values: {} };
    byTc[tc].values[name] = metric.values;
    Object.keys(metric.thresholds).forEach((expr) => {
      const t = metric.thresholds[expr];
      const ok = typeof t === 'boolean' ? !t : t.ok; // very old k6 versions use `true` = failed
      if (!ok) {
        byTc[tc].passed = false;
        byTc[tc].failures.push({ metric: name, threshold: expr });
      }
    });
  });
  // When setup() stops the script (for example a missing key in .env) no iteration runs and every threshold is
  // evaluated over empty data, which k6 reports as passed. Such a run is not a result: record it as not executed.
  const iterations = data.metrics.iterations ? data.metrics.iterations.values.count : 0;
  if (!iterations) {
    Object.keys(byTc).forEach((tc) => {
      byTc[tc].passed = false;
      byTc[tc].notRun = true;
      byTc[tc].failures = [
        { metric: 'iterations', threshold: 'count>0 (no iteration ran: setup() stopped the script, usually missing test data)' },
      ];
    });
  }
  const out = { script: script, finishedAt: new Date().toISOString(), results: Object.values(byTc) };
  const files = { stdout: textSummary(data, { indent: ' ', enableColors: true }) };
  files['artifacts/test-results/k6/' + script + '.json'] = JSON.stringify(out, null, 2);
  return files;
}
