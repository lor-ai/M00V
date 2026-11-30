#!/usr/bin/env node
// M00V Packer: bags a movement for analysis.
// A .move file is an ordinary zip with one extra file, MOVEMENT.json, that says what is in the bag. No dependencies: Node 18 or later.
//
//   node packer/m00v-pack.mjs pack [folder] [-o out.move]   bag a folder (default: this repository)
//   node packer/m00v-pack.mjs analyze <file.move>           read the label and report the protein content
//   node packer/m00v-pack.mjs unpack <file.move> [folder]   empty the bag into a folder
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..');
const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist']);
const LABEL = 'MOVEMENT.json';

const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = buf => { let c = 0xffffffff; for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const mb = n => (n / 1048576).toFixed(2) + ' MB';
const stamp = (d = new Date()) => d.toISOString().replace(/[-:T]/g, '').slice(0, 12); // YYYYMMDDHHMM, UTC

// what a file is made of, nutritionally speaking
const PROTEIN = new Set(['.js', '.mjs', '.cjs', '.wasm']);                       // code: the part that does the work
const FAT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.woff', '.woff2', '.ico', '.icns', '.ply', '.glb', '.stl']); // pictures, fonts, models: dense, slow to burn
const kindOf = name => { const e = path.extname(name).toLowerCase(); return PROTEIN.has(e) ? 'protein' : FAT.has(e) ? 'fat' : 'fibre'; }; // everything else keeps things regular

function walk(dir, base = dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (ent.isSymbolicLink()) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) { if (!SKIP_DIRS.has(ent.name)) walk(full, base, out); }
    else if (ent.isFile() && !ent.name.endsWith('.move')) out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out;
}

function zip(entries) { // entries: [{ name, data }]
  const parts = [], central = []; let off = 0;
  for (const { name, data } of entries) {
    const nm = Buffer.from(name, 'utf8'), packed = zlib.deflateRawSync(data, { level: 9 }), store = packed.length >= data.length;
    const body = store ? data : packed, crc = crc32(data);
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(store ? 0 : 8, 8);
    h.writeUInt16LE(0, 10); h.writeUInt16LE(0x21, 12); h.writeUInt32LE(crc, 14); h.writeUInt32LE(body.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(nm.length, 26);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(store ? 0 : 8, 10);
    c.writeUInt16LE(0, 12); c.writeUInt16LE(0x21, 14); c.writeUInt32LE(crc, 16); c.writeUInt32LE(body.length, 20); c.writeUInt32LE(data.length, 24); c.writeUInt16LE(nm.length, 28); c.writeUInt32LE(off, 42);
    parts.push(h, nm, body); central.push(c, nm); off += 30 + nm.length + body.length;
  }
  const cd = Buffer.concat(central), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(off, 16);
  return Buffer.concat([...parts, cd, end]);
}

function unzip(buf) { // -> [{ name, data }]
  let e = buf.length - 22; while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0) throw new Error('not a .move file (no zip directory found)');
  const n = buf.readUInt16LE(e + 10); let p = buf.readUInt32LE(e + 16); const out = [];
  for (let i = 0; i < n; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('damaged .move file');
    const method = buf.readUInt16LE(p + 10), crc = buf.readUInt32LE(p + 16), csize = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28), xl = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), lo = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nl), ds = lo + 30 + buf.readUInt16LE(lo + 26) + buf.readUInt16LE(lo + 28), raw = buf.subarray(ds, ds + csize);
    const data = method === 0 ? Buffer.from(raw) : zlib.inflateRawSync(raw);
    if (crc32(data) !== crc) throw new Error('damaged entry: ' + name);
    out.push({ name, data }); p += 46 + nl + xl + cl;
  }
  return out;
}

function analysis(files) { // files: [{ name, bytes }]
  const g = { protein: 0, fat: 0, fibre: 0 }; let total = 0;
  for (const f of files) { g[kindOf(f.name)] += f.bytes; total += f.bytes; }
  const pct = k => total ? Math.round(g[k] / total * 100) : 0;
  return { total, protein: pct('protein'), fat: pct('fat'), fibre: pct('fibre') };
}
function report(label) {
  const a = analysis(label.files);
  console.log(`  sample        ${label.name} ${label.appVersion || ''}`.trimEnd());
  console.log(`  bagged        ${label.packedAt}`);
  console.log(`  contents      ${label.files.length} pieces, ${mb(a.total)}`);
  console.log(`  protein       ${a.protein}%   (code)`);
  console.log(`  fat           ${a.fat}%   (pictures, fonts, models)`);
  console.log(`  fibre         ${a.fibre}%   (everything else)`);
  console.log(`  verdict       ${a.protein >= 60 ? 'a high-protein movement' : a.protein >= 30 ? 'a balanced movement' : 'needs more meat'}`);
}

function pack(folder, outArg) {
  const src = path.resolve(folder || REPO); if (!fs.statSync(src).isDirectory()) throw new Error('not a folder: ' + src);
  let pkg = {}; try { pkg = JSON.parse(fs.readFileSync(path.join(src, 'package.json'), 'utf8')); } catch (e) {}
  const names = walk(src).filter(n => n !== LABEL), entries = [], files = [];
  for (const name of names) { const data = fs.readFileSync(path.join(src, name)); entries.push({ name, data }); files.push({ name, bytes: data.length, sha256: crypto.createHash('sha256').update(data).digest('hex') }); }
  const label = { format: 'm00v-move', formatVersion: 1, name: pkg.productName || path.basename(src), appVersion: pkg.version || null, packedAt: new Date().toISOString(), files };
  entries.unshift({ name: LABEL, data: Buffer.from(JSON.stringify(label, null, 1)) });
  const out = path.resolve(outArg || `${label.name}_${label.appVersion || 'movement'}_${stamp()}.move`), buf = zip(entries);
  fs.writeFileSync(out, buf);
  console.log(`Bagged and sealed: ${path.basename(out)} (${mb(buf.length)})`); report(label);
}
function readLabel(file) {
  const entries = unzip(fs.readFileSync(file)), l = entries.find(e => e.name === LABEL);
  if (!l) throw new Error('no label in the bag (MOVEMENT.json is missing)');
  return { entries, label: JSON.parse(l.data.toString('utf8')) };
}
function analyze(file) { if (!file) throw new Error('which .move file?'); console.log(`Analysis of ${path.basename(file)}`); report(readLabel(file).label); }
function unpack(file, folder) {
  if (!file) throw new Error('which .move file?');
  const { entries, label } = readLabel(file), dest = path.resolve(folder || path.basename(file, '.move'));
  const sums = new Map(label.files.map(f => [f.name, f.sha256])); let n = 0;
  for (const { name, data } of entries) {
    if (name === LABEL) continue;
    const to = path.resolve(dest, name); if (to !== dest && !to.startsWith(dest + path.sep)) throw new Error('refusing a path outside the folder: ' + name);
    if (sums.has(name) && crypto.createHash('sha256').update(data).digest('hex') !== sums.get(name)) throw new Error('contents do not match the label: ' + name);
    fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, data); n++;
  }
  console.log(`Emptied ${n} pieces into ${dest}`);
}

const [cmd, ...rest] = process.argv.slice(2);
const oi = rest.indexOf('-o'), outArg = oi >= 0 ? rest.splice(oi, 2)[1] : null;
try {
  if (cmd === 'pack') pack(rest[0], outArg);
  else if (cmd === 'analyze') analyze(rest[0]);
  else if (cmd === 'unpack') unpack(rest[0], rest[1]);
  else console.log('M00V Packer\n  pack [folder] [-o out.move]   bag a folder (default: this repository)\n  analyze <file.move>           read the label and report the protein content\n  unpack <file.move> [folder]   empty the bag into a folder');
} catch (e) { console.error('m00v-pack: ' + e.message); process.exit(1); }
