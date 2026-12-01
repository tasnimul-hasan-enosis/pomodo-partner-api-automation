import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderBugReport, severityFromPriority, slug, stripAnsi } from '../reporting/bugReportMarkdown';

test('severity follows priority', () => {
  assert.deepEqual(['P1', 'P2', 'P3', 'x'].map(severityFromPriority), ['Critical', 'Major', 'Minor', 'Major']);
});

test('slug and stripAnsi clean text', () => {
  assert.equal(slug('Key shows: masked & dated!'), 'key-shows-masked-dated');
  assert.equal(stripAnsi('\u001b[31mred\u001b[0m'), 'red');
});

test('a draft report has per-step expected results, evidence and Jira fields', () => {
  const md = renderBugReport({
    tcId: '08-PAI-KEY-01',
    title: 'Generate Key',
    layer: 'UI',
    priority: 'P1',
    requirement: 'Key management',
    role: 'Tech User',
    precondition: 'None',
    steps: [{ step: 'Click Generate Key.', expected: 'A masked key appears.' }],
    actual: 'Expected 1 got 2',
    environment: { 'Base URL': 'https://qa' },
    attachments: { screenshots: ['./attachments/s.png'], videos: ['./attachments/v.webm'] },
  });
  assert.match(md, /^# \[BUG-DRAFT\] 08-PAI-KEY-01/);
  assert.match(md, /\| 1 \| Click Generate Key\. \| A masked key appears\. \|/);
  assert.match(md, /!\[Screenshot 1\]\(\.\/attachments\/s\.png\)/);
  assert.match(md, /Jira-ready fields/);
});
