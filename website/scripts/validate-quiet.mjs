// Runs `npm run validate`, saves the full log, prints a short summary (full failure tail on error).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const t0 = Date.now();
const r = spawnSync('npm run validate', { shell: true, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
const log = (r.stdout || '') + (r.stderr || '');
fs.writeFileSync('.validate.log', log);
const secs = Math.round((Date.now() - t0) / 1000);
if (r.status === 0) {
  const lines = log.split('\n');
  const keep = lines.filter((l) => /Tests\s+\d+|Test Files|passed|error TS|warning|✓ Compiled|Generating static pages/i.test(l)).slice(-8);
  console.log(`VALIDATE OK (${secs}s). Full log: website/.validate.log`);
  if (keep.length) console.log(keep.join('\n'));
} else {
  const lines = log.split('\n');
  const bad = lines.map((l, i) => [l, i]).filter(([l]) => /error|fail|✗|×|FAIL|ERR!/i.test(l));
  const first = bad.length ? Math.max(0, bad[0][1] - 5) : Math.max(0, lines.length - 60);
  console.log(`VALIDATE FAILED (exit ${r.status}, ${secs}s). Full log: website/.validate.log`);
  console.log(lines.slice(first, first + 80).join('\n'));
}
process.exit(r.status ?? 1);
