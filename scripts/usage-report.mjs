// Token usage report from Claude Code session logs for this project.
// Usage: node scripts/usage-report.mjs [--dir <projects-subdir>] [--since YYYY-MM-DD]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const root = path.join(os.homedir(), '.claude', 'projects');
const dir = opt('--dir')
  ? path.resolve(opt('--dir'))
  : path.join(
      root,
      path.resolve(process.cwd()).replace(/[:\\/]/g, '-').replace(/ /g, '-'),
    );
const since = opt('--since') ? Date.parse(opt('--since')) : 0;
if (!fs.existsSync(dir)) {
  console.error('Log dir not found:', dir);
  process.exit(1);
}

const k = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : (n / 1e3).toFixed(0) + 'k');
const tot = { turns: 0, in: 0, cc: 0, cr: 0, out: 0, img: 0, reread: 0, compacts: 0 };
const rows = [];

for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.jsonl'))) {
  const s = { id: f.slice(0, 8), turns: 0, in: 0, cc: 0, cr: 0, out: 0, peak: 0, img: 0, reread: 0, compacts: 0 };
  const seen = new Set();
  const imgReads = new Map();
  const toolById = {};
  for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
    if (!line) continue;
    let o;
    try { o = JSON.parse(line); } catch { continue; }
    if (since && o.timestamp && Date.parse(o.timestamp) < since) continue;
    if (o.isCompactSummary) s.compacts++;
    const m = o.message;
    if (!m) continue;
    if (o.type === 'assistant' && m.usage) {
      const key = m.id || o.uuid;
      if (!seen.has(key)) {
        seen.add(key);
        const u = m.usage;
        s.turns++;
        s.in += u.input_tokens || 0;
        s.cc += u.cache_creation_input_tokens || 0;
        s.cr += u.cache_read_input_tokens || 0;
        s.out += u.output_tokens || 0;
        s.peak = Math.max(s.peak, (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0));
      }
    }
    if (Array.isArray(m.content)) {
      for (const c of m.content) {
        if (c.type === 'tool_use') toolById[c.id] = c;
        if (c.type === 'tool_result') {
          const t = toolById[c.tool_use_id];
          const p = t?.input?.file_path;
          if (t?.name === 'Read' && p && /\.(png|jpe?g|webp|gif)$/i.test(p)) {
            s.img++;
            const n = (imgReads.get(p) || 0) + 1;
            imgReads.set(p, n);
            if (n > 1) s.reread++;
          }
        }
      }
    }
  }
  if (!s.turns) continue;
  s.avg = Math.round((s.cr + s.cc + s.in) / s.turns);
  rows.push(s);
  for (const x of Object.keys(tot)) tot[x] += s[x] || 0;
}

rows.sort((a, b) => b.cr - a.cr);
console.log('session   turns  avgCtx  peakCtx  cacheRead  cacheWrite  output  imgReads(re)  compacts');
for (const s of rows)
  console.log(
    [s.id, String(s.turns).padStart(5), k(s.avg).padStart(7), k(s.peak).padStart(8), k(s.cr).padStart(10), k(s.cc).padStart(11), k(s.out).padStart(7), `${s.img}(${s.reread})`.padStart(12), String(s.compacts).padStart(8)].join('  '),
  );
const avg = tot.turns ? Math.round((tot.cr + tot.cc + tot.in) / tot.turns) : 0;
console.log(`\nTOTAL turns=${tot.turns} avgCtx=${k(avg)} cacheRead=${k(tot.cr)} cacheWrite=${k(tot.cc)} output=${k(tot.out)} imgReads=${tot.img} reReads=${tot.reread} compacts=${tot.compacts}`);
console.log('Baseline (2026-11-30): turns=5765 avgCtx=274k cacheRead=1578M cacheWrite=14.5M output=3.2M');
