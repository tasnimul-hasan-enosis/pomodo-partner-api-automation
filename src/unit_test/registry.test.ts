import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  automationPathFor,
  extractTcIds,
  getTestCase,
  groupIdOf,
  loadBlockers,
  loadTestCases,
  openBlockersFor,
  parseMarkdown,
} from '../testcases/registry';

test('Test-Cases.md has 70 uniquely numbered cases with metadata', () => {
  const cases = loadTestCases(true);
  assert.equal(cases.length, 70);
  assert.equal(new Set(cases.map((c) => c.id)).size, 70);
  assert.ok(cases.every((c) => c.steps.length > 0 && c.role && c.precondition));
});

test('layers add up: 27 API, 26 UI, 11 E2E, 6 PERF', () => {
  const count = (layer: string) => loadTestCases().filter((c) => c.layer === layer).length;
  assert.deepEqual([count('API'), count('UI'), count('E2E'), count('PERF')], [27, 26, 11, 6]);
});

test('extractTcIds finds new-format ids only', () => {
  assert.deepEqual(extractTcIds('[16-PAI-RSP-01] title, also 59-PAI-PRF-03 and 2024-01-31'), ['16-PAI-RSP-01', '59-PAI-PRF-03']);
});

test('parseMarkdown reads role, precondition and step rows', () => {
  const md = [
    '## Group 01 - Demo',
    '',
    '### 01-AAA-BBB-01 - Demo case',
    '',
    '| Field        | Value |',
    '| ------------ | ----- |',
    '| Role         | Tester |',
    '| Environment  | QA |',
    '| Precondition | None |',
    '',
    '| #   | Steps | Expected result |',
    '| --- | ----- | --------------- |',
    '| 1   | Do it | Done |',
    '',
  ].join('\n');
  const [c] = parseMarkdown(md);
  assert.equal(c.id, '01-AAA-BBB-01');
  assert.equal(c.role, 'Tester');
  assert.deepEqual(c.steps, [{ step: 'Do it', expected: 'Done' }]);
  assert.equal(c.group, 'Group 01 - Demo');
});

test('a malformed case heading is rejected', () => {
  assert.throws(() => parseMarkdown('### 1-BAD - Title\n'), /Malformed test case heading/);
});

test('group id and automation file follow the layer', () => {
  assert.equal(groupIdOf(getTestCase('16-PAI-RSP-01')!), 'group-03');
  assert.equal(automationPathFor(getTestCase('01-PAI-TAB-01')!), 'tests/group-01/01-PAI-TAB-01.spec.ts');
  assert.equal(automationPathFor(getTestCase('16-PAI-RSP-01')!), 'tests/group-03/16-PAI-RSP-01.spec.ts');
  assert.equal(automationPathFor(getTestCase('57-PAI-PRF-01')!), 'k6/group-06/57-PAI-PRF-01.js');
});

test('blockers: layer feature flag plus the case own blockers (own fixed data, not the live file)', () => {
  const live = loadBlockers();
  const allOpen = Object.fromEntries(Object.entries(live.blockers).map(([id, b]) => [id, { ...b, status: 'open' as const }]));
  // A fixed case with its own blockers, so the test does not depend on which blockers the live meta file still lists.
  const tc = { ...getTestCase('60-PAI-PRF-04')!, blockedBy: ['Q-14', 'TD-01'] };
  assert.deepEqual(openBlockersFor(tc, { ...live, blockers: allOpen }).sort(), ['FEAT-API', 'Q-14', 'TD-01']);
  const apiReady = { ...allOpen, 'FEAT-API': { ...allOpen['FEAT-API'], status: 'resolved' as const } };
  assert.deepEqual(openBlockersFor(tc, { ...live, blockers: apiReady }).sort(), ['Q-14', 'TD-01']);
});
