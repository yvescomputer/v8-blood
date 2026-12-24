// Generates src/parsing/parsing_unittest_cases_<n>_tests.blood from the tests of V8's
// test/unittests/parser/parsing-unittest.cc that consist of contexts, statements and whether they parse
// (RunParserSyncTest and RunModuleParserSyncTest). The other tests are translated by hand.
// Usage: node tools/parsing/gen_unit_cases.mjs <v8 checkout> <repo root>
import fs from 'node:fs';
const [v8, out] = process.argv.slice(2);
let source = fs.readFileSync(`${v8}/test/unittests/parser/parsing-unittest.cc`, 'utf8').replace(/\\\n/g, ' ');

const tokenize = (text) => text.match(/\bR"(\w*)\([^]*?\)\1"|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\/\/[^\n]*|\/\*[^]*?\*\/|##|\w+|[^\s\w]/g)?.filter((t) => !/^\/[/*]/.test(t)) ?? [];
const macros = new Map();
function expand(tokens, depth = 0) {
  if (depth > 20) throw new Error('macro recursion');
  const result = [];
  for (let i = 0; i < tokens.length; i++) {
    const m = macros.get(tokens[i]);
    if (!m || tokens[i + 1] !== '(') { result.push(tokens[i]); continue; }
    let level = 0, j = i + 1;
    const args = [[]];
    for (;; j++) {
      const t = tokens[j];
      if (t === '(' && level++ === 0) continue;
      if (t === ')' && --level === 0) break;
      if (t === ',' && level === 1) { args.push([]); continue; }
      args.at(-1).push(t);
    }
    const body = [];
    for (let k = 0; k < m.body.length; k++) {
      const p = m.params.indexOf(m.body[k]);
      if (m.body[k] === '#') body.push(JSON.stringify(args[m.params.indexOf(m.body[++k])].join('')));
      else if (p >= 0) body.push(...args[p]);
      else body.push(m.body[k]);
    }
    result.push(...expand(body, depth + 1));
    i = j;
  }
  return result;
}
// Bytes, since the C++ strings are UTF-8 with escapes for single bytes.
function bytes(literal) {
  const s = literal.slice(1, -1), b = [];
  for (let i = 0; i < s.length;) {
    if (s[i] !== '\\') { const c = String.fromCodePoint(s.codePointAt(i)); b.push(...Buffer.from(c)); i += c.length; continue; }
    const c = s[i + 1];
    let m;
    if (c === 'x') { m = /^[0-9a-fA-F]+/.exec(s.slice(i + 2)); b.push(parseInt(m[0], 16)); i += 2 + m[0].length; }
    else if ((m = /^[0-7]{1,3}/.exec(s.slice(i + 1)))) { b.push(parseInt(m[0], 8)); i += 1 + m[0].length; }
    else if (c === 'u') { b.push(...Buffer.from(String.fromCodePoint(parseInt(s.slice(i + 2, i + 6), 16)))); i += 6; }
    else { b.push({n: 10, r: 13, t: 9, v: 11, f: 12, b: 8, '0': 0}[c] ?? c.charCodeAt(0)); i += 2; }
  }
  return b;
}
function initializer(tokens) {
  let i = 0;
  const value = () => {
    if (tokens[i] === '{') {
      i++;
      const list = [];
      while (tokens[i] !== '}') { list.push(value()); if (tokens[i] === ',') i++; }
      i++;
      return list;
    }
    if (tokens[i] === 'nullptr') { i++; return null; }
    if (/^R?"/.test(tokens[i])) {
      const all = [];
      for (; /^R?"/.test(tokens[i]); i++) all.push(...(tokens[i][0] === 'R' ? Buffer.from(/^R"(\w*)\(([^]*)\)\1"$/.exec(tokens[i])[2]) : bytes(tokens[i])));
      const b = Buffer.from(all), text = b.toString('utf8');
      if (!Buffer.from(text).equals(b)) throw new Error('not UTF-8');
      return text;
    }
    throw new Error('value ' + tokens.slice(i, i + 5).join(' '));
  };
  return value();
}
const quote = (s) => '"' + [...s].map((c) => {
  if (c === '"' || c === '\\') return '\\' + c;
  if (c === '$') return '$$';
  if (c === '\n') return '\\n'; if (c === '\r') return '\\r'; if (c === '\t') return '\\t';
  const n = c.codePointAt(0);
  return n < 32 || n > 126 ? `\\u{${n.toString(16)}}` : c;
}).join('') + '"';

const tests = [];
const skipped = [];
const parts = source.split(/^(?=TEST_F\()/m);
for (const part of parts) {
  let m;
  const define = (text) => { for (const d of text.matchAll(/^[ ]*#define (\w+)\(([^)]*)\)(.*)$/gm)) macros.set(d[1], {params: d[2].split(',').map((s) => s.trim()), body: tokenize(d[3])}); };
  if (!part.startsWith('TEST_F')) define(part);
  if (!(m = /^TEST_F\(\w+, (\w+)\) \{([^]*)$/.exec(part))) continue;
  const [, name, rest] = m;
  const end = /^\}/m.exec(rest);
  const body = rest.slice(0, end ? end.index : undefined);
  const after = end ? rest.slice(end.index) : '';
  if (!/ParserSyncTest\(|kSources\[\]|kErrorSources\[\]/.test(body)) { skipped.push(name); define(after); continue; }
  let local = body;
  define(body);
  local = local.replace(/^[ ]*#.*$/gm, '');
  const tokens = expand(tokenize(local));
  const arrays = new Map(), blocks = [];
  let flags = {}, runs = [], problem;
  const text = tokens.join(' ');
  for (const f of text.matchAll(/FLAG_SCOPE \( (\w+) \)|FlagScope < bool > \w+ \( & v8_flags \. (\w+) , true \)/g)) flags[f[1] ?? f[2]] = true;
  const perRun = /\{ (i :: FlagScope)/.test(text);
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i] === '{' && (tokens[i - 1] === ']' || (tokens[i - 1] === '=' && tokens[i - 2] === ']'))) {
      let n = tokens[i - 1] === '=' ? i - 2 : i - 1;
      i--;
      while (tokens[n] === ']' ) { n--; while (tokens[n] !== '[') n--; n--; }
      let level = 0, j = i + 1;
      do { if (tokens[j] === '{') level++; if (tokens[j] === '}') level--; j++; } while (level);
      try { arrays.set(tokens[n], initializer(tokens.slice(i + 1, j))); } catch (e) { arrays.set(tokens[n], String(e)); }
      i = j - 1;
    } else if (/^Run(Module)?ParserSyncTest$/.test(tokens[i])) {
      const [c, , s, , r] = tokens.slice(i + 2);
      const contexts = arrays.get(c), statements = arrays.get(s);
      if (!Array.isArray(contexts) || !Array.isArray(statements)) { problem = `${c} ${contexts} ${s} ${statements}`; continue; }
      runs.push({contexts: contexts.filter((x) => x[0] !== null), statements: statements.filter((x) => x !== null), result: r, module: tokens[i] === 'RunModuleParserSyncTest'
        || /^[^;]*nullptr , 0 , true/.test(tokens.slice(i + 2, i + 30).join(' '))});
    }
  }
  // Modules that the test parses in a loop of its own; those that should parse are no scripts.
  for (const [n, ok] of [['kSources', true], ['kErrorSources', false]]) {
    if (!arrays.has(n) || /ParserSyncTest/.test(text)) continue;
    if (!Array.isArray(arrays.get(n))) throw new Error(arrays.get(n));
    runs.push({contexts: [['', '']], statements: arrays.get(n), result: ok ? 'kSuccess' : 'kError', module: true});
    if (ok && /! i :: parsing :: ParseProgram/.test(text)) runs.push({...runs.at(-1), result: 'kError', module: false});
  }
  if (problem || perRun || !runs.length) { skipped.push(name + (problem ? ` (${problem})` : perRun ? ' (flags change)' : '')); if (!runs.length || perRun) continue; }
  define(after);
  const lines = [`test "${name}" {`];
  const known = {js_decorators: 'js_decorators', js_defer_import_eval: 'js_defer_import_eval', js_source_phase_imports: 'js_source_phase_imports', harmony_import_attributes: 'harmony_import_attributes'};
  lines.push('    let flags = sync_flags()');
  for (const f in flags) lines.push(`    flags.${known[f] ?? (() => { throw new Error(f); })()} = true`);
  for (const r of runs) {
    lines.push('    {');
    lines.push(`        let contexts: Vec<SyncContext> = [${r.contexts.map(([a, b]) => `SyncContext { before: ${quote(a)}, after: ${quote(b)} }`).join(', ')}]`);
    lines.push('        let statements: Vec<str> = [');
    for (const s of r.statements) lines.push(`            ${quote(s)},`);
    lines.push('        ]');
    lines.push(`        run_parser_sync(contexts, statements, ${r.result === 'kSuccess' ? 'true' : 'false'}, ${r.module}, flags)`);
    lines.push('    }');
    if (!/^k(Success|Error)$/.test(r.result)) throw new Error(r.result);
  }
  lines.push('}', '');
  tests.push(lines);
}
let part = 0, lines = [];
const flush = () => {
  if (!lines.length) return;
  fs.writeFileSync(`${out}/src/parsing/parsing_unittest_cases_${++part}_tests.blood`,
    `/// Port of V8 test/unittests/parser/parsing-unittest.cc\n///\n/// Generated by tools/parsing/gen_unit_cases.mjs.\nnamespace v8.parsing\n\n${lines.join('\n')}`);
  lines = [];
};
for (const t of tests) { if (lines.length + t.length > 1400) flush(); lines.push(...t); }
flush();
console.log(`${tests.length} tests in ${part} files; not generated (${skipped.length}):\n${skipped.join('\n')}`);
