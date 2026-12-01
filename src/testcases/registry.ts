import fs from 'fs';
import path from 'path';

/**
 * Test-case registry. Parses test_cases/Test-Cases.md (the agreed format, the single source of truth):
 *   ### NN-AREA-SUB-NN - Title
 *   | Field | Value |  (Role, Environment, Precondition)
 *   | # | Steps | Expected result |
 * and merges machine metadata (layer, priority, requirement, blockedBy) from test-case-meta.json,
 * so the Markdown can stay exactly in the agreed format.
 */
export const ROOT = path.resolve(__dirname, '../..');
export const TC_DIR = path.join(ROOT, 'test_cases');
export const TC_FILE = path.join(TC_DIR, 'Test-Cases.md');
export const META_FILE = path.join(TC_DIR, 'test-case-meta.json');
export const BLOCKERS_FILE = path.join(TC_DIR, 'blockers.json');
export const ARTIFACTS_DIR = path.join(ROOT, 'artifacts');
export const RESULTS_DIR = path.join(ARTIFACTS_DIR, 'test-results');
export const DRAFT_BUGS_DIR = path.join(RESULTS_DIR, 'draft-bug-reports');

/** e.g. 16-PAI-RSP-01  (global serial - area - feature - counter) */
export const TC_ID_RE = /\b\d{2}-[A-Z][A-Z0-9]*-[A-Z][A-Z0-9]*-\d{2}\b/g;
const HEADER_RE = /^### (\d{2}-[A-Z][A-Z0-9]*-[A-Z][A-Z0-9]*-\d{2}) - (.+)$/;

export interface Blocker {
  type: 'feature' | 'query' | 'test-data';
  status: 'open' | 'resolved';
  description: string;
}
export interface BlockerConfig {
  layerFeature: Record<string, string[]>;
  blockers: Record<string, Blocker>;
}
export interface Step {
  step: string;
  expected: string;
}
export interface CaseMeta {
  legacyId?: string;
  layer: string;
  priority: string;
  requirement: string;
  blockedBy: string[];
}
export interface TestCase extends CaseMeta {
  id: string;
  title: string;
  group: string;
  role: string;
  environment: string;
  precondition: string;
  steps: Step[];
}

/**
 * Reads the list of open and resolved blockers.
 * @returns The parsed contents of test_cases/blockers.json.
 */
export function loadBlockers(): BlockerConfig {
  return JSON.parse(fs.readFileSync(BLOCKERS_FILE, 'utf8')) as BlockerConfig;
}

/**
 * Reads Test-Cases.md with Windows line endings converted to plain newlines.
 * @returns The file content.
 */
function readMd(): string {
  return fs.readFileSync(TC_FILE, 'utf8').replace(/\r\n/g, '\n');
}

/**
 * Splits one Markdown table row into trimmed cells (escaped pipes are kept as text).
 * @param line - A row such as "| a | b | c |".
 * @returns The cell texts.
 */
function cells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split(/(?<!\\)\|/)
    .map((c) => c.trim().replace(/\\\|/g, '|'));
}

/**
 * Finds the Markdown tables in a block of lines.
 * @param lines - The lines to scan.
 * @returns One array of rows per table; the "---" separator row is removed.
 */
function tables(lines: string[]): string[][][] {
  const out: string[][][] = [];
  let cur: string[][] | undefined;
  for (const l of lines) {
    if (l.startsWith('|')) {
      (cur ??= []).push(cells(l));
    } else if (cur) {
      out.push(cur.filter((_, i) => i !== 1));
      cur = undefined;
    }
  }
  if (cur) out.push(cur.filter((_, i) => i !== 1));
  return out;
}

/**
 * Finds the last "## Group ..." heading in a block of lines.
 * @param lines - The lines to scan.
 * @returns The heading text without "## ", or an empty string when there is none.
 */
function lastGroup(lines: string[]): string {
  return (
    [...lines]
      .reverse()
      .find((l) => /^## Group /.test(l))
      ?.replace(/^## /, '') ?? ''
  );
}

/**
 * Parses Test-Cases.md into cases (without the metadata).
 * @param md - The Markdown text; defaults to the content of Test-Cases.md.
 * @returns One entry per `###` case heading, in file order.
 * @throws Error when a case heading is malformed or a case lacks its two tables.
 */
export function parseMarkdown(md: string = readMd()): Omit<TestCase, keyof CaseMeta>[] {
  const result: Omit<TestCase, keyof CaseMeta>[] = [];
  let group = '';
  for (const chunk of md.split(/^(?=### )/m)) {
    const lines = chunk.split('\n');
    const header = lines[0].match(HEADER_RE);
    if (!header) {
      if (lines[0].startsWith('### '))
        throw new Error(`Malformed test case heading: "${lines[0]}" (expected "### NN-AREA-SUB-NN - Title")`);
      group = lastGroup(lines) || group;
      continue;
    }
    const end = lines.findIndex((l, i) => i > 0 && l.startsWith('## '));
    const body = lines.slice(1, end === -1 ? undefined : end);
    const [fieldTable, stepTable] = tables(body);
    if (!fieldTable || !stepTable) throw new Error(`${header[1]}: expected a Field/Value table followed by a Steps table`);
    const field = (name: string): string => fieldTable.find((r) => r[0] === name)?.[1] ?? '';
    const steps: Step[] = stepTable.slice(1).map((r) => ({ step: r[1] ?? '', expected: r[2] ?? '' }));
    result.push({
      id: header[1],
      title: header[2].trim(),
      group,
      role: field('Role'),
      environment: field('Environment'),
      precondition: field('Precondition'),
      steps,
    });
    group = lastGroup(lines) || group;
  }
  return result;
}

let cache: TestCase[] | undefined;

/**
 * Loads every test case: Markdown content merged with its metadata.
 * @param fresh - Re-read the files instead of using the cached copy (default: false).
 * @returns All test cases in file order.
 * @throws Error on duplicate IDs, a case without metadata, or metadata without a case.
 */
export function loadTestCases(fresh = false): TestCase[] {
  if (cache && !fresh) return cache;
  const meta = (JSON.parse(fs.readFileSync(META_FILE, 'utf8')) as { cases: Record<string, CaseMeta> }).cases;
  const parsed = parseMarkdown();
  const seen = new Set<string>();
  for (const c of parsed) {
    if (seen.has(c.id)) throw new Error(`Duplicate test case id ${c.id} in Test-Cases.md`);
    seen.add(c.id);
  }
  const missing = parsed.filter((c) => !meta[c.id]).map((c) => c.id);
  const orphan = Object.keys(meta).filter((id) => !seen.has(id));
  if (missing.length || orphan.length) {
    throw new Error(
      [
        missing.length && `Cases without an entry in test-case-meta.json: ${missing.join(', ')}`,
        orphan.length && `Entries in test-case-meta.json without a case in Test-Cases.md: ${orphan.join(', ')}`,
      ]
        .filter(Boolean)
        .join('\n'),
    );
  }
  cache = parsed.map((c) => ({ ...c, ...meta[c.id] }));
  return cache;
}

/**
 * Looks up one test case.
 * @param id - Case ID such as 16-PAI-RSP-01.
 * @returns The case, or undefined when the ID does not exist.
 */
export function getTestCase(id: string): TestCase | undefined {
  return loadTestCases().find((t) => t.id === id);
}

/**
 * Finds all test case IDs mentioned in a text.
 * @param text - Any text, for example a test title or a file's content.
 * @returns The distinct IDs found.
 */
export function extractTcIds(text: string): string[] {
  return Array.from(new Set(text.match(TC_ID_RE) ?? []));
}

/**
 * Builds the folder name of a case's group.
 * @param tc - The test case.
 * @returns For example "group-03" for "Group 03 - Inventory API response contract".
 */
export function groupIdOf(tc: TestCase): string {
  const n = tc.group.match(/^Group (\d+)/)?.[1];
  if (!n) throw new Error(`Case ${tc.id} is not inside a "## Group NN" section`);
  return `group-${n.padStart(2, '0')}`;
}

/**
 * Gives the file where a case's automation must live (one file per case).
 * @param tc - The test case.
 * @returns Repository-relative path: tests/<group>/<id>.spec.ts for UI, API and E2E (Playwright), k6/<group>/<id>.js for PERF.
 */
export function automationPathFor(tc: TestCase): string {
  const g = groupIdOf(tc);
  if (tc.layer === 'PERF') return `k6/${g}/${tc.id}.js`;
  return `tests/${g}/${tc.id}.spec.ts`;
}

/**
 * Lists the blockers that still stop a case from running.
 * @param tc - The test case.
 * @param cfg - Blocker configuration; defaults to the current blockers.json.
 * @returns Open blocker IDs: the case's own plus the feature flags of its layer.
 */
export function openBlockersFor(tc: TestCase, cfg: BlockerConfig = loadBlockers()): string[] {
  const all = [...(cfg.layerFeature[tc.layer] ?? []), ...tc.blockedBy];
  return Array.from(new Set(all)).filter((id) => (cfg.blockers[id]?.status ?? 'open') === 'open');
}
