// Compares accept or reject, error text and error positions of the Blood parser with those of the V8 in Node.
//
//   node --experimental-vm-modules --allow-natives-syntax tools/parsing/compare_with_node.mjs RUNNER [--mutate N [--seed S]] [--eager] [--show K] PATH...
//
// RUNNER is a build of v8.parsing.parse_runner.main. With --mutate, N changed copies are made of the files given (a token
// removed, doubled, swapped, or replaced), so that nearly all of them have a syntax error somewhere.
// Regular expressions are checked by another part of the port: differences by an error in one are counted apart.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {spawnSync} from 'node:child_process';

const args = process.argv.slice(2);
const runner = args.shift();
let mutate = 0, seed = 1, show = 40, eager = false;
const roots = [];
while (args.length) {
  const a = args.shift();
  if (a === '--mutate') mutate = +args.shift();
  else if (a === '--seed') seed = +args.shift();
  else if (a === '--show') show = +args.shift();
  else if (a === '--eager') eager = true;
  else roots.push(a);
}
function* walk(p) {
  if (fs.statSync(p).isDirectory()) for (const e of fs.readdirSync(p).sort()) yield* walk(path.join(p, e));
  else if (/\.m?js$/.test(p)) yield p;
}
let state = seed >>> 0;
const random = (n) => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return Math.floor((state / 4294967296) * n); };
const isModule = (file, text) => file.endsWith('.mjs') || /^\/\/ MODULE$|^flags: \[.*module.*\]/m.test(text);

let files = roots.flatMap((r) => [...walk(r)]);
let cases = [];
if (mutate) {
  const dir = path.resolve('out/mutants');
  fs.rmSync(dir, {recursive: true, force: true});
  fs.mkdirSync(dir, {recursive: true});
  const spare = ['(', ')', '{', '}', '[', ']', ';', ',', '=>', '=', '...', '?.', '.', ':', '?', 'let', 'const', 'var', 'class', 'function', 'async', 'await', 'yield',
    'of', 'in', 'static', 'get', 'set', 'eval', 'arguments', 'return', 'break', 'continue', 'super', 'new', 'this', 'import', 'export', 'default', 'enum', 'extends', '#x', '`', "'use strict'",
    '1', '08', '010', '1n', '**', '??', '||', '&&=', '++', '-', '!', 'delete', 'typeof', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'try', 'catch', 'finally', 'throw', 'with',
    'null', 'true', 'using', 'x', 'constructor', 'prototype', '__proto__', '*', '"\\08"', '\\u0061', 'l\\u0065t', '/'];
  files = files.filter((f) => fs.statSync(f).size < 6000);
  for (let i = 0; i < mutate; i++) {
    const file = files[random(files.length)];
    const text = fs.readFileSync(file, 'utf8').replace(/^(\s*\/\/[^\n]*\n|\s*\/\*[\s\S]*?\*\/\s*)*/, '');
    const tokens = text.match(/\s+|[\p{ID_Continue}$#]+|"[^"\n]*"|'[^'\n]*'|\/\/[^\n]*|[=!<>?&|*+.-]+|[^]/gu) ?? [];
    const real = tokens.map((t, k) => (/^\s|^\/\//.test(t) ? -1 : k)).filter((k) => k >= 0);
    if (!real.length) continue;
    for (let n = 1 + random(2); n > 0; n--) {
      const k = real[random(real.length)], o = real[random(real.length)];
      switch (random(5)) {
        case 0: tokens[k] = ''; break;
        case 1: tokens[k] = tokens[k] + ' ' + tokens[k]; break;
        case 2: [tokens[k], tokens[o]] = [tokens[o], tokens[k]]; break;
        case 3: tokens[k] = spare[random(spare.length)]; break;
        case 4: tokens[k] = tokens[k] + ' ' + spare[random(spare.length)]; break;
      }
    }
    const out = path.join(dir, `${i}.${isModule(file, fs.readFileSync(file, 'utf8')) ? 'mjs' : 'js'}`);
    fs.writeFileSync(out, tokens.join(''));
    cases.push([out.endsWith('.mjs'), out]);
  }
} else {
  cases = files.map((f) => [isModule(f, fs.readFileSync(f, 'utf8')), f]);
}

const result = spawnSync(runner, ['check', '--natives', ...(eager ? ['--eager'] : [])], {
  input: cases.map(([m, f]) => (m ? 'module:' : '') + f).join('\n'), maxBuffer: 1 << 30, encoding: 'utf8'});
const ours = new Map(result.stdout.split('\n').filter(Boolean).map((l) => { const [f, ...rest] = l.split('\t'); return [f, rest]; }));
if (result.status !== 0) console.log('runner stopped:', result.status, result.signal, result.stderr.slice(-2000));

function theirs(module, file, text) {
  try {
    module ? new vm.SourceTextModule(text, {identifier: 'x.js'}) : new vm.Script(text, {filename: 'x.js'});
    return ['ok'];
  } catch (e) {
    if (!(e instanceof SyntaxError)) return ['other', String(e)];
    // x.js:LINE / source line / carets
    const m = /^x\.js:(\d+)\n(.*)\n([ \t]*)(\^+)\n/.exec(e.stack ?? '');
    return ['error', e.message, m ? +m[1] : -1, m ? m[3].length : -1, m ? m[4].length : -1];
  }
}
function locate(text, start, end) {
  let line = 1, from = 0;
  for (let i = 0; i < start; i++) {
    const c = text[i];
    if (c === '\n' || c === '\u2028' || c === '\u2029' || (c === '\r' && text[i + 1] !== '\n')) { line++; from = i + 1; }
  }
  return [line, start - from, end - start];
}
// Which runtime functions exist differs between versions.
const isNative = (r, i) => r[0] === 'error' && /^\w+ is not defined$|^Runtime function given wrong/.test(r[i]);
// Where V8 16.2, the version that is ported, is known to differ from the V8 14.6 in Node 26 (each checked in V8's source).
const isVersion = (a, b, text) =>
  // An error in the head of `for await` ends the statement now, and does not become this one without a position.
  (/for-await-of/.test(a[1]) && a[2] === -1) ||
  // The position of a private name without a class around it.
  // It is not reported for a class with another error.
  /^Private field/.test(a[1]) ||
  // The rest of an object pattern has its own message.
  /^`\.\.\.` must be followed/.test(b[3]) ||
  // `...` starts parameters only where an arrow function can be.
  (b[3] === "Unexpected token '...'" && /Rest|Unexpected token|Missing|Invalid/.test(a[1])) ||
  // `new import(x).y`
  /^Cannot use new with import/.test(b[3]) ||
  // Strict code cannot assign to calls.
  (a[0] === 'ok' && /^Invalid left-hand side/.test(b[3])) ||
  // `for await ({x = 1}[0] of y)`
  (/^Invalid shorthand property/.test(b[3]) && /for\s+await/.test(text)) ||
  // `await` in static fields.
  (a[1] === 'Unexpected reserved word' && /static[^]*await/.test(text)) ||
  // Escaped `using`, and `let` and `static` with escapes at the start of a statement.
  /\\u0075sing/.test(text) ||
  // Source phase imports are behind a flag.
  /import\s*\.?\s*source/.test(text) ||
  // `get`, `set`, `static` and others with escapes are names where a modifier cannot stand.
  (/^Keyword must not contain/.test(a[1] ?? '') && /\\u/.test(text));
let version = 0, natives = 0, same = 0, sameErrors = 0, verdict = 0, message = 0, position = 0, regexp = 0, missing = 0, shown = 0;
const say = (kind, file, a, b) => { if (shown++ < show) console.log(`${kind} ${file}\n    v8:    ${JSON.stringify(a)}\n    blood: ${JSON.stringify(b)}`); };
for (const [module, file] of cases) {
  const text = fs.readFileSync(file, 'utf8');
  const a = theirs(module, file, text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  const b = ours.get((module ? 'module:' : '') + file);
  if (!b) { missing++; continue; }
  if (a[0] === 'other') { say('OTHER', file, a, b); continue; }
  if (a[0] === 'error' && /^Invalid regular expression: \//.test(a[1]) && a[1] !== b[3]) { regexp++; continue; }
  if (isNative(a, 1) !== isNative(b, 3)) { natives++; continue; }
  if ((a[0] !== b[0] || a[1] !== b.slice(3).join('\t') || /^Private/.test(a[1])) && isVersion(a, b, text)) { version++; continue; }
  if (a[0] !== b[0]) { verdict++; say('VERDICT', file, a, b); continue; }
  if (a[0] === 'ok') { same++; continue; }
  if (a[1] !== b.slice(3).join('\t')) { message++; say('MESSAGE', file, a, b); continue; }
  const [line, column, length] = locate(text, +b[1], +b[2]);
  if (a[2] !== -1 && (a[2] !== line || a[3] !== column || (a[4] !== length && a[4] !== 1))) { position++; say('POSITION', file, a, [...b, line, column, length]); continue; }
  sameErrors++;
}
console.log(`cases ${cases.length}: both accept ${same}, same error ${sameErrors}; differ in accepting ${verdict}, in text ${message}, in position ${position}; regexp errors ${regexp}; other runtime functions ${natives}; known differences of versions ${version}; no answer ${missing}`);
