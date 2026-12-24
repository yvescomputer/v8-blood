// Writes src/builtins/<area>_cases_tests.blood from tools/builtins/cases/<area>.js: every line there is a program, and what the program
// gives in this Node is the expected value. A line that ends in `//= RESULT` says itself what is expected, for what the pinned V8 does otherwise
// than the older V8 of Node. Run it with Node 26: node --js-sum-precise tools/builtins/gen_cases.mjs AREA...
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The time zone that the test evaluator uses
process.env.TZ = 'Europe/Zurich'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const hex4 = (c) => c.toString(16).padStart(4, '0');
const text = (s) => '"' + Array.from({ length: s.length }, (_, i) => s.charCodeAt(i)).map((c) => c >= 32 && c < 127 && c !== 34 && c !== 92 ? String.fromCharCode(c) : '\\u' + hex4(c)).join('') + '"';
// The format of show_value in src/builtins/js_eval_tests.blood
function show(v, depth = 0) {
  if (typeof v === 'string') return text(v);
  if (typeof v === 'symbol') return v.toString();
  if (typeof v === 'number') return Object.is(v, -0) ? '-0' : String(v);
  if (typeof v === 'bigint') return v + 'n';
  if (v === null || typeof v === 'undefined' || typeof v === 'boolean') return String(v);
  if (typeof v === 'function') return 'function';
  if (depth > 4) return '...';
  if (v instanceof RegExp) return 'regexp ' + v.toString();
  if (v instanceof Error) return String(v);
  const array = Array.isArray(v);
  const parts = [];
  Reflect.ownKeys(v).forEach((k, i) => {
    if (array && k === 'length') return;
    const index = typeof k === 'string' && /^(0|[1-9][0-9]*)$/.test(k);
    parts.push((!array || !index || (i > 0 && Number(k) !== i) ? String(k) + ': ' : '') + show(v[k], depth + 1));
  });
  return array ? '[' + parts.join(', ') + ']' : '{' + parts.join(', ') + '}';
}
const quote = (s) => '"' + s.replace(/[\\"]/g, '\\$&').replace(/\$/g, '$$$$').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t') + '"';
const EAGER = new Set(['calls', 'properties', 'stack_traces']);
const PER_TEST = 60;
for (const area of process.argv.slice(2)) {
  const programs = readFileSync(join(root, 'tools/builtins/cases', area + '.js'), 'utf8').split('\n').filter((l) => l !== '' && !l.startsWith('//'));
  const cases = [];
  for (const line of programs) {
    // "PROGRAM //=> RESULT" is for what the ported V8, which is newer, does differently from this Node.
    const [source, given] = line.split(/ \/\/=>? /);
    if (given !== undefined) { cases.push([source, given]); continue; }
    let result;
    try {
      const v = (0, eval)(source);
      // What the microtasks do to the value is shown too.
      await new Promise(setImmediate);
      if (source.includes('waitAsync')) await new Promise((r) => setTimeout(r, 340));
      result = show(v);
    } catch (e) { result = 'throws ' + show(e); }
    cases.push([source, result]);
  }
  let out = `/// The cases of tools/builtins/cases/${area}.js with the results of Node ${process.versions.node}, written by tools/builtins/gen_cases.mjs.\nnamespace v8\n`;
  for (let i = 0; i < cases.length; i += PER_TEST) {
    const part = i / PER_TEST + 1;
    const name = `${area}_cases_${part}`;
    out += `\nfn ${name}() -> Vec<(str, str)> {\n    [\n` + cases.slice(i, i + PER_TEST).map(([s, r]) => `        (${quote(s)}, ${quote(r)}),\n`).join('') + '    ]\n}\n';
    // What is about inline caches gets its feedback vectors with the first call. V8 waits for some calls or loops, and few cases are that long.
    const variants = EAGER.has(area)
      ? [['', 0, ''], [' with feedback', 0, 'eager_feedback(iso)\n    '], [' with feedback under GC stress', 7, 'eager_feedback(iso)\n    ']]
      : [['', 0, ''], [' under GC stress', 7, '']];
    for (const [label, stress, prepare] of variants)
      out += `test "${area} cases ${part}${label}" { provide { std.Unsafe } { provide { Sys } { assert with_realm(${stress}) { iso => ${prepare}assert count_failures(iso, ${name}()) == 0 } } } }\n`;
  }
  writeFileSync(join(root, 'src/builtins', area + '_cases_tests.blood'), out);
  console.log(area, cases.length);
}
