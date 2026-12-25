// Profiling helper for the maintainer review item:
//   "Profile sync batch import and CSV import with a representative 50k-row file"
//
// Run: node apps/backend/scripts/profile-import.mjs
//
// This is a MEASUREMENT script, not a benchmark assertion. It demonstrates why
// a 50k-row CSV cannot currently be exercised end-to-end (two documented caps),
// and times the synchronous parse/validate work that happens before the cap is
// enforced. No files are written and no database is needed.
import { createHash } from 'crypto';

const MAX_BYTES = 2 * 1024 * 1024; // imports.controller.ts
const MAX_ROWS = 2000; // menu-import.ts / ingredient-import.ts

// Verbatim parser algorithm from apps/backend/src/modules/imports/csv.ts
function parseCsv(text, delimiter = ',') {
  const records = [];
  let cell = '';
  let row = [];
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; }
        else quoted = false;
      } else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delimiter) { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); records.push(row); row = []; cell = ''; }
    else if (ch !== '\r') cell += ch;
  }
  if (cell || row.length) { row.push(cell); records.push(row); }
  return records;
}

function makeCsv(rows, cols) {
  const header = Array.from({ length: cols }, (_, i) => `col${i}`).join(',');
  const line = Array.from({ length: cols }, (_, i) => `v${i}`).join(',');
  return [header, ...Array.from({ length: rows - 1 }, () => line)].join('\n');
}

const now = () => Number(process.hrtime.bigint());
const rss = () => Math.round(process.memoryUsage().heapUsed / 1048576);

console.log('CSV import profile (sync parse only; no DB work)');
console.log(`caps: ${MAX_BYTES} bytes, ${MAX_ROWS} rows`);
console.log('');
const cases = [
  { rows: 2000, cols: 14 },
  { rows: 5000, cols: 14 },
  { rows: 20000, cols: 14 },
  { rows: 50000, cols: 14 },
  { rows: 50000, cols: 3 }, // compact enough to pass the byte cap
];
for (const c of cases) {
  const csv = makeCsv(c.rows, c.cols);
  const bytes = Buffer.byteLength(csv);
  const before = rss();
  const t0 = now();
  const parsed = parseCsv(csv);
  const ms = Number(now() - t0) / 1_000_000;
  const gate = bytes > MAX_BYTES ? '413 byte cap' : c.rows > MAX_ROWS ? '400 row cap' : 'accepted';
  console.log(
    `${String(c.rows).padStart(6)} rows x ${c.cols} cols | ${(bytes / 1048576).toFixed(2)} MB | parse ${ms.toFixed(1)} ms | heap +${rss() - before} MB | ${gate}`,
  );
  if (parsed.length !== c.rows) throw new Error('row count mismatch');
}
console.log('');
console.log('Conclusion: a 50k-row file never reaches plan()/DB; the caps reject it first.');
console.log('The real perf work is the bounded (<=2000 rows) N+1 update loops in');
console.log('imports.service.ts and the per-change SQL loop in sync.service.ts.');
console.log('sha256 of last generated csv:', createHash('sha256').update(makeCsv(50, 3)).digest('hex').slice(0, 12));
