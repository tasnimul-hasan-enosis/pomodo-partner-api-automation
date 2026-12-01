/**
 * Converts a Playwright .webm failure video into a small, playable H.264 .mp4 for bug reports.
 * Usage: npm run video:convert -- <input.webm> <output.mp4>
 */
import { spawnSync } from 'child_process';
import fs from 'fs';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const ffmpeg = require('ffmpeg-static') as string | null;
const [input, output] = process.argv.slice(2);

if (!input || !output) {
  console.error('Usage: npm run video:convert -- <input.webm> <output.mp4>');
  process.exit(2);
}
if (!ffmpeg) {
  console.error('ffmpeg-static has no binary for this platform. Install ffmpeg and run it manually.');
  process.exit(1);
}
if (!fs.existsSync(input)) {
  console.error(`Input file not found: ${input}`);
  process.exit(2);
}
const res = spawnSync(
  ffmpeg,
  [
    '-y',
    '-i',
    input,
    '-c:v',
    'libx264',
    '-preset',
    'veryslow',
    '-crf',
    '28',
    '-r',
    '10',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    output,
  ],
  { stdio: 'inherit' },
);
if (res.status === 0)
  console.log(`Wrote ${output}. Check the duration and that on-screen text is readable, then delete the .webm if it is no longer needed.`);
process.exit(res.status ?? 1);
