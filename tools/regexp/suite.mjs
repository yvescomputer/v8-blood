// Runs V8's own regexp tests and test262's RegExp tests on Node twice: as it is, and with every match done by the Blood
// port (shim.cjs). Usage: node suite.mjs ORACLE TMP_DIR [MODE=exec] [FILTER]
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { REFS, corpusFiles } from './lib.mjs';

const [oracle, tmp, mode = 'exec', filter = ''] = process.argv.slice(2);
const here = import.meta.dirname;
const files = corpusFiles().filter(f => f.includes(filter));
function one(file, shim) {
  const src = readFileSync(file, 'utf8');
  if (/^\s*negative:/m.test(src) && file.includes('test262')) return Promise.resolve({ skip: 'negative syntax test' });
  if (/flags:\s*\[[^\]]*module/.test(src) || file.endsWith('.mjs')) return Promise.resolve({ skip: 'module' });
  const kind = file.includes('/test262/') ? 'test262' : 'mjsunit';
  const flags = kind === 'mjsunit' ? [...src.matchAll(/^\/\/ Flags: (.*)$/mg)].flatMap(m => m[1].trim().split(/\s+/)) : [];
  if (kind === 'mjsunit' && !flags.includes('--allow-natives-syntax')) flags.push('--allow-natives-syntax');
  const has = f => flags.includes(f);
  const m = shim !== "exec" ? shim : has("--enable-experimental-regexp-engine-on-excessive-backtracks") ? "fallback" : has("--enable-experimental-regexp-engine") || has("--default-to-experimental-regexp-engine") ? "linear" : shim;
  return new Promise(done => {
    const p = spawn(process.execPath, [...flags, join(here, 'run_one.cjs'), file, kind, m, oracle, tmp], { stdio: ['ignore', 'pipe', 'pipe'], detached: true });
    let out = '';
    p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    const t = setTimeout(() => { out = 'FAIL 0 timeout'; process.kill(-p.pid, 'SIGKILL'); }, 60000);
    p.on('close', code => { clearTimeout(t); const l = out.split('\n').find(x => /^(PASS|FAIL) /.test(x)); done({ ok: code === 0, calls: l ? +l.split(' ')[1] : 0, text: l ? l.slice(5) : out.slice(0, 400) }); });
  });
}
const rows = [];
let next = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  while (next < files.length) {
    const f = files[next++];
    const plain = await one(f, 'none');
    rows.push({ f: f.slice(REFS.length + 1), plain, blood: plain.skip ? plain : await one(f, mode) });
  }
}));
rows.sort((a, b) => a.f < b.f ? -1 : 1);
const n = { both: 0, onlyNode: 0, onlyBlood: 0, neither: 0, skipped: 0, unused: 0, calls: 0 };
for (const { f, plain, blood } of rows) {
  if (plain.skip) { n.skipped++; continue; }
  n.calls += blood.calls;
  if (plain.ok && blood.ok) { n.both++; if (!blood.calls) n.unused++; }
  else if (plain.ok) { n.onlyNode++; console.log(`ONLY NODE PASSES  ${f}\n    ${blood.text}`); }
  else if (blood.ok) { n.onlyBlood++; console.log(`ONLY BLOOD PASSES ${f}\n    node: ${plain.text}`); }
  else { n.neither++; console.log(`BOTH FAIL         ${f}\n    node: ${plain.text}\n    blood: ${blood.text}`); }
}
writeFileSync(join(tmp, 'suite.json'), JSON.stringify(rows, null, 1));
console.log(`suite: ${rows.length} files, ${n.skipped} skipped, ${n.both} pass with both (${n.unused} of them never match), ${n.onlyNode} only with Node's engine, ${n.onlyBlood} only with Blood's, ${n.neither} with neither; ${n.calls} calls to Blood`);
