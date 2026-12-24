// Runs one test file in this process: `node run_one.cjs FILE KIND SHIM_MODE|none ORACLE TMP`. Exits with 0 if it passes.
'use strict';
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const [file, kind, mode, oracle, tmp] = process.argv.slice(2);
const src = fs.readFileSync(file, 'utf8');
const refs = file.slice(0, file.indexOf(kind === 'mjsunit' ? '/v8/test/' : '/test262/'));
const run = f => vm.runInThisContext(fs.readFileSync(f, 'utf8'), { filename: f });
globalThis.print = () => {};
globalThis.gc ??= () => {};
if (kind === 'mjsunit') {
  globalThis.load = f => run(path.join(refs, 'v8', f));
  globalThis.d8 = { file: { execute: globalThis.load } };
  run(path.join(refs, 'v8/test/mjsunit/mjsunit.js'));
} else {
  globalThis.$262 = { createRealm() { const c = vm.createContext({}); return { global: vm.runInContext('globalThis', c), evalScript: s => vm.runInContext(s, c) }; }, evalScript: s => vm.runInThisContext(s) };
  const includes = /includes:\s*\[([^\]]*)\]/.exec(src)?.[1].split(',').map(x => x.trim()).filter(Boolean) ?? [];
  for (const f of ['assert.js', 'sta.js', ...includes]) run(path.join(refs, 'test262/harness', f));
}
let count = { n: 0 };
if (mode !== 'none') count = require('./shim.cjs').install(oracle, tmp, mode, /RegExp\.(\$|last|left|right|input|multiline)|RegExp\[/.test(src));
let ok = true, text = '';
try {
  vm.runInThisContext((/flags:\s*\[[^\]]*onlyStrict/.test(src) ? '"use strict";\n' : '') + src, { filename: file });
} catch (e) { ok = false; text = String(e?.stack ?? e?.message ?? e).split('\n').slice(0, 6).join(' | '); }
fs.writeSync(1, `${ok ? 'PASS' : 'FAIL'} ${count.n} ${text}\n`);
process.exit(ok ? 0 : 1);
