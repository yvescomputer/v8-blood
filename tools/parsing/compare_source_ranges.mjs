// Compares the source ranges of the Blood parser with the block coverage counters that the V8 of Node makes for them.
// Usage: node --no-warnings tools/parsing/compare_source_ranges.mjs <runner> <list of scripts>
// V8 makes no counters for code that it finds unreachable or unused, so ranges only in Blood are counted apart.
import fs from 'node:fs';
import {execFileSync, spawnSync} from 'node:child_process';
if (process.argv[2] === '--child') {
  const v8 = await import('node:v8'), vm = await import('node:vm'), {Session} = await import('node:inspector');
  const session = new Session();
  session.connect();
  session.post('Profiler.enable');
  session.post('Profiler.startPreciseCoverage', {callCount: true, detailed: true});
  for (const f of ['--no-lazy', '--allow-natives-syntax', '--no-compilation-cache', '--trace-block-coverage']) v8.setFlagsFromString(f);
  // Compiles the helpers of Node before the first file.
  new vm.Script('1', {filename: 'x'});
  try { new vm.Script('}'); } catch {}
  for (const file of fs.readFileSync(process.argv[3], 'utf8').split('\n').filter(Boolean)) {
    const text = fs.readFileSync(file, 'utf8');
    fs.writeSync(1, `@@FILE ${file}\n`);
    try { new vm.Script(text, {filename: 'x'}); } catch { fs.writeSync(1, '@@ERROR\n'); }
    fs.writeSync(1, '@@END\n');
  }
  process.exit(0);
}
const [runner, listFile] = process.argv.slice(2);
const files = fs.readFileSync(listFile, 'utf8').split('\n').filter(Boolean);
const mine = new Map(execFileSync(runner, ['ranges'], {input: files.join('\n'), maxBuffer: 1 << 30}).toString().split('\n').filter(Boolean).map((l) => { const [f, ...r] = l.split('\t'); return [f, r]; }));
const tmp = `${listFile}.part`;
const count = {same: 0, ranges: 0, onlyMoreInBlood: 0, moreInBlood: 0, different: 0, error: 0, crash: 0};
for (let i = 0; i < files.length; i += 40) {
  fs.writeFileSync(tmp, files.slice(i, i + 40).join('\n'));
  const out = spawnSync(process.execPath, ['--no-warnings', process.argv[1], '--child', tmp], {maxBuffer: 1 << 30}).stdout?.toString('latin1') ?? '';
  const parts = out.split('@@FILE ').slice(1);
  count.crash += Math.min(40, files.length - i) - parts.length;
  for (const part of parts) {
    const p = part.split('@@END')[0], file = p.slice(0, p.indexOf('\n')), m = mine.get(file);
    if (p.includes('@@ERROR') || m[0] === 'error') { count.error++; continue; }
    const theirs = [...p.matchAll(/^\{(-?\d+),(-?\d+)\}$/gm)].map((x) => `${x[1]},${x[2]}`);
    const blood = diff(m, theirs), node = diff(theirs, m);
    if (node.length) { count.different++; console.log(`${file}\n  blood ${blood.join(' ')}\n  node  ${node.join(' ')}`); }
    else if (blood.length) { count.onlyMoreInBlood++; count.moreInBlood += blood.length; console.log(`${file}\n  blood ${blood.join(' ')}\n  node  `); }
    else count.same++;
    count.ranges += theirs.length - node.length;
  }
}
function diff(a, b) {
  const rest = new Map();
  for (const x of b) rest.set(x, (rest.get(x) ?? 0) + 1);
  return a.filter((x) => { const n = rest.get(x) ?? 0; if (n) rest.set(x, n - 1); return n === 0; });
}
console.log(JSON.stringify(count));
