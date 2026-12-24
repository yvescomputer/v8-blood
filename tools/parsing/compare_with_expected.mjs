// Compares the errors of the Blood parser with the `.out` files of V8's test/message, which belong to the version that is
// ported. Usage: node tools/parsing/compare_with_expected.mjs RUNNER <v8 checkout>/test/message
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const [runner, root] = process.argv.slice(2);
function* walk(p) {
  if (fs.statSync(p).isDirectory()) for (const e of fs.readdirSync(p).sort()) yield* walk(path.join(p, e));
  else if (/\.m?js$/.test(p) && fs.existsSync(p.replace(/m?js$/, 'out'))) yield p;
}
const files = [...walk(root)];
const isModule = (f) => f.endsWith('.mjs') || /^\/\/ MODULE$/m.test(fs.readFileSync(f, 'utf8'));
const lines = spawnSync(runner, ['check', '--natives'], {input: files.map((f) => (isModule(f) ? 'module:' : '') + f).join('\n'), encoding: 'utf8', maxBuffer: 1 << 28}).stdout.split('\n');
let same = 0, runtime = 0, other = 0, different = 0;
files.forEach((f, i) => {
  const [, kind, start, end, ...message] = lines[i].split('\t');
  const out = fs.readFileSync(f.replace(/m?js$/, 'out'), 'utf8');
  const m = /^\*%\(basename\)s:(\d+): (SyntaxError: .*)\n(.*)\n( *)(\^+)/m.exec(out);
  if (kind === 'ok') { m ? other++ && 0 : runtime++; if (m) console.log(`accepted: ${f}\n    ${m[2]}`); return; }
  const text = fs.readFileSync(f, 'utf8');
  const line = text.slice(0, +start).split('\n').length, column = +start - (text.lastIndexOf('\n', +start - 1) + 1);
  if (m && m[2] === 'SyntaxError: ' + message.join('\t') && +m[1] === line && m[4].length === column && (m[5].length === end - start || m[5].length === 1 || text.slice(+start, +end).includes('\n'))) { same++; return; }
  different++;
  console.log(`different: ${f}\n    expected ${m ? [m[2], m[1], m[4].length, m[5].length] : out.slice(0, 200)}\n    blood ${[message, line, column, end - start]}`);
});
console.log(`files ${files.length}: same syntax error ${same}, no syntax error in either ${runtime}, accepted by blood only ${other}, different ${different}`);
