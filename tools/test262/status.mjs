#!/usr/bin/env node
// Prints the test262 tables of docs/STATUS.md from the results of tools/test262.mjs.
//
//   node tools/test262/status.mjs out/test262.json
import fs from 'node:fs';

const KINDS = ['pass', 'fail', 'crash', 'timeout', 'skipped'];
const { results } = JSON.parse(fs.readFileSync(process.argv[2] ?? 'out/test262.json', 'utf8'));

function table(title, key) {
  const rows = new Map();
  for (const r of results) {
    const k = key(r.name.split('/'));
    if (k === null) continue;
    if (!rows.has(k)) rows.set(k, Object.fromEntries(KINDS.map((s) => [s, 0])));
    const row = rows.get(k);
    if (!(r.status in row)) throw new Error(`unknown status ${r.status}`);
    row[r.status]++;
  }
  const line = (name, row) => `| ${name} | ${KINDS.map((s) => row[s]).join(' | ')} |`;
  const sum = Object.fromEntries(KINDS.map((s) => [s, [...rows.values()].reduce((n, r) => n + r[s], 0)]));
  console.log(`| ${title} | ${KINDS.join(' | ')} |\n|---|${KINDS.map(() => '---:').join('|')}|`);
  for (const [k, row] of [...rows].sort(([a], [b]) => (a < b ? -1 : 1))) console.log(line(k, row));
  console.log(`${line('**total**', sum)}\n`);
}

table('directory', ([top]) => top);
table('builtin (`built-ins/`)', ([top, name]) => (top === 'built-ins' ? name : null));
table('part of the language (`language/`)', ([top, name]) => (top === 'language' ? name : null));

const reasons = new Map();
for (const r of results) if (r.status === 'skipped') reasons.set(r.reason, (reasons.get(r.reason) ?? 0) + 1);
for (const [reason, n] of reasons) console.log(`${n} skipped: ${reason}`);
console.log('\nTests that did not pass:\n');
for (const r of results) if (!['pass', 'skipped'].includes(r.status)) console.log(`- ${r.name}${r.status === 'fail' ? '' : ` (${r.status})`}`);
