// Writes src/builtins/<name>_script_tests.blood from tools/builtins/scripts/<name>.js: a script that leaves lines of text in
// globalThis.result, and those lines from this Node, without the stack frames of Node itself.
// Run it with Node 26: node tools/builtins/gen_scripts.mjs NAME...
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const quote = (s) => '"' + s.replace(/[\\"]/g, '\\$&').replace(/\$/g, '$$$$').replace(/\n/g, '\\n').replace(/\t/g, '\\t') + '"';
const lines = (s) => s.split('\n').map((l) => `        ${quote(l)},\n`).join('');
for (const name of process.argv.slice(2)) {
  const source = readFileSync(join(root, 'tools/builtins/scripts', name + '.js'), 'utf8').trimEnd();
  // A realm of its own, without Node's globals
  const realm = vm.createContext(vm.constants.DONT_CONTEXTIFY);
  vm.runInContext(source, realm, { filename: `/${name}.js` });
  await new Promise((r) => setTimeout(r, 50));
  const result = realm.result.split('\n').filter((l) => !/\(?node:|gen_scripts/.test(l)).join('\n');
  let out = `/// tools/builtins/scripts/${name}.js with the results of Node ${process.versions.node}, written by tools/builtins/gen_scripts.mjs.\nnamespace v8\n`;
  out += `\nfn ${name}_source() -> Vec<str> {\n    [\n${lines(source)}    ]\n}\nfn ${name}_result() -> Vec<str> {\n    [\n${lines(result)}    ]\n}\n`;
  for (const [label, stress] of [['', 0], [' under GC stress', 7]])
    out += `test "${name} script${label}" { provide { std.Unsafe } { provide { Sys } { assert with_realm(${stress}) { iso => assert differing_lines(iso, "/${name}.js", ${name}_source(), ${name}_result()) == 0 } } } }\n`;
  writeFileSync(join(root, 'src/builtins', name + '_script_tests.blood'), out);
  console.log(name, result.split('\n').length);
}
