// Writes src/d8/bundle_cases_tests.blood from tools/d8/bundles/*.js: bundles of modules in the format of d8's --bundle that call
// log(...values), and the lines that they log in this Node, where every module is a file.
// Run it with Node 26: node tools/d8/gen_bundles.mjs
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const quote = (s) => '"' + s.replace(/[\\"]/g, '\\$&').replace(/\$/g, '$$$$').replace(/\n/g, '\\n').replace(/\t/g, '\\t') + '"';
const lines = (s) => s.split('\n').map((l) => `        ${quote(l)},\n`).join('');
let out = `/// The bundles of tools/d8/bundles with what they log in Node ${process.versions.node}, written by tools/d8/gen_bundles.mjs.\nnamespace v8\n`;
for (const file of readdirSync(join(root, 'tools/d8/bundles')).sort()) {
  const name = file.slice(0, -3);
  const source = readFileSync(join(root, 'tools/d8/bundles', file), 'utf8').trimEnd();
  const flags = [...source.matchAll(/^\/\/ Flags: (.*)$/gm)].flatMap((m) => m[1].split(' '));
  const dir = mkdtempSync(join(tmpdir(), 'bundle-'));
  let entry;
  for (const part of source.split(/^(?=\/\/ JS_BUNDLE_MODULE)/m)) {
    const m = /^\/\/ JS_BUNDLE_MODULE(_ENTRYPOINT)?:(.*)\n/.exec(part);
    if (!m) continue;
    writeFileSync(join(dir, m[2]), m[2].endsWith('.json') ? part.slice(m[0].length) : part);
    if (m[1]) entry = m[2];
  }
  writeFileSync(join(dir, 'log.cjs'), 'globalThis.log = (...a) => console.log(a.map(String).join(" "));');
  const result = execFileSync(process.execPath, ['--no-warnings', ...flags, '--require', './log.cjs', entry], { cwd: dir, encoding: 'utf8' }).trimEnd();
  rmSync(dir, { recursive: true });
  out += `\nfn ${name}_bundle() -> Vec<str> {\n    [\n${lines(source)}    ]\n}\nfn ${name}_log() -> Vec<str> {\n    [\n${lines(result)}    ]\n}\n`;
  const list = `[${flags.map(quote).join(', ')}]`;
  out += `test "bundle ${name}" { provide { std.Unsafe } { provide { Sys } { assert differing_log_lines(${list}, ${name}_bundle(), ${name}_log()) == 0 } } }\n`;
  out += `test "bundle ${name} under GC stress" { provide { std.Unsafe } { provide { Sys } { assert differing_log_lines([${[...flags, '--gc-interval=20', '--verify-heap'].map(quote).join(', ')}], ${name}_bundle(), ${name}_log()) == 0 } } }\n`;
  console.log(name, result.split('\n').length);
}
writeFileSync(join(root, 'src/d8/bundle_cases_tests.blood'), out);
