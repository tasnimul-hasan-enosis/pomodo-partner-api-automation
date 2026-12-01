/**
 * Reads the optional group filter from the command line.
 * Accepts `--group=03`, `--group 03`, `--group=3` or `--group=group-03`.
 * @param argv - The argument list to read (default: the current process arguments).
 * @returns The group folder name such as "group-03", or undefined when no filter was given.
 * @throws Error when the value is not a group number.
 */
export function groupFilter(argv: string[] = process.argv.slice(2)): string | undefined {
  const i = argv.findIndex((a) => a === '--group' || a.startsWith('--group='));
  if (i === -1) return undefined;
  const raw = argv[i].includes('=') ? argv[i].split('=')[1] : argv[i + 1];
  const n = raw?.match(/(\d+)$/)?.[1];
  if (!n) throw new Error(`Invalid --group value "${raw}". Use for example --group=03.`);
  return `group-${n.padStart(2, '0')}`;
}
