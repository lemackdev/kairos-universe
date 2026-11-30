// Downscale an image, or build a contact sheet from a folder, so a model reads far fewer image tokens.
// Usage:
//   node scripts/shot.mjs <in.png> [out.png] [width=800]
//   node scripts/shot.mjs --sheet <dir> [out.png] [cols=3] [thumbWidth=400]
// Uses `sharp` from website/node_modules.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(path.resolve('website/package.json'));
const sharp = require('sharp');
const [a, b, c, d, e] = process.argv.slice(2);
const tmp = (n) => path.join(os.tmpdir(), n);

if (a === '--sheet') {
  const dir = b;
  const out = c || tmp('sheet.png');
  const cols = Number(d) || 3;
  const w = Number(e) || 400;
  const files = fs.readdirSync(dir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort();
  if (!files.length) throw new Error('no images in ' + dir);
  const thumbs = await Promise.all(
    files.map((f) => sharp(path.join(dir, f)).resize({ width: w }).png().toBuffer({ resolveWithObject: true })),
  );
  const rowsN = Math.ceil(thumbs.length / cols);
  const cellH = Math.max(...thumbs.map((t) => t.info.height));
  const composite = thumbs.map((t, i) => ({ input: t.data, left: (i % cols) * w, top: Math.floor(i / cols) * cellH }));
  await sharp({ create: { width: cols * w, height: rowsN * cellH, channels: 3, background: '#222' } })
    .composite(composite)
    .png()
    .toFile(out);
  console.log(out, files.length + ' images:', files.join(', '));
} else {
  if (!a) {
    console.error('usage: node scripts/shot.mjs <in> [out] [width]');
    process.exit(1);
  }
  const out = b || tmp('shot-' + path.basename(a));
  const w = Number(c) || 800;
  const info = await sharp(a).resize({ width: w, withoutEnlargement: true }).png({ compressionLevel: 9 }).toFile(out);
  console.log(out, `${info.width}x${info.height}`, info.size + ' bytes');
}
