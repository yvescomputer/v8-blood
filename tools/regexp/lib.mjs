// Shared helpers of the differential tests: case files, the Blood oracle binary, and Node's answers.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

export const hex = s => { let o = ''; for (let i = 0; i < s.length; i++) o += s.charCodeAt(i).toString(16).padStart(4, '0'); return o; };
export const caseLine = c => `${c.flags || '-'}\t${c.lastIndex ?? 0}\t${hex(c.pattern)}\t${hex(c.subject ?? '')}`;

export function runBlood(bin, mode, cases, tmp, extra = []) {
  writeFileSync(tmp, cases.map(caseLine).join('\n') + '\n');
  const out = execFileSync(bin, [mode, tmp, ...extra], { maxBuffer: 1 << 30, encoding: 'latin1' });
  return out.split('\n').slice(0, -1);
}

// Like runBlood, but survives crashes and hangs of the binary: the case that caused it gets the answer CRASH.
export function runBloodSafe(bin, mode, cases, tmp, timeout = 20000, crashes = { left: 40, slow: new Set() }) {
  // One case without an answer is enough for a pattern.
  const skip = cases.map(c => crashes.slow.has(c.pattern));
  if (skip.includes(true)) {
    const rest = runBloodSafe(bin, mode, cases.filter((_, i) => !skip[i]), tmp, timeout, crashes);
    let k = 0;
    return skip.map(x => x ? 'CRASH timeout' : rest[k++]);
  }
  if (!cases.length) return [];
  if (cases.length > 20000) {
    let all = [];
    for (let i = 0; i < cases.length; i += 20000) all = all.concat(runBloodSafe(bin, mode, cases.slice(i, i + 20000), tmp, timeout, crashes));
    return all;
  }
  writeFileSync(tmp, cases.map(caseLine).join('\n') + '\n');
  try {
    const out = execFileSync(bin, [mode, tmp], { maxBuffer: 1 << 30, encoding: 'latin1', timeout, stdio: ['ignore', 'pipe', 'pipe'] });
    return out.split('\n').slice(0, -1);
  } catch (e) {
    if (cases.length === 1) {
      if (e.signal === 'SIGTERM') crashes.slow.add(cases[0].pattern); else crashes.left--;
      return ['CRASH ' + (e.signal === 'SIGTERM' ? 'timeout' : String(e.stderr).split('\n').slice(0, 2).join(' | '))];
    }
    if (crashes.left <= 0) return cases.map(() => 'CRASH (not run)');
    const h = cases.length >> 1;
    const t = Math.max(1000, timeout >> 1);
    return runBloodSafe(bin, mode, cases.slice(0, h), tmp, t, crashes).concat(runBloodSafe(bin, mode, cases.slice(h), tmp, t, crashes));
  }
}

export function errorText(e, c) {
  const p = `Invalid regular expression: /${c.pattern}/${[...c.flags].sort().join("")}: `;
  return e.message.startsWith(p) ? e.message.slice(p.length) : e.message;
}

export function walk(dir, filter, out = []) {
  for (const n of readdirSync(dir).sort()) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, filter, out); else if (filter(p)) out.push(p);
  }
  return out;
}

// Regexp literals and RegExp("..") strings of a JS source, found with a rough scan. A wrong candidate is still a valid
// input, because every candidate is judged by Node.
export function extractPatterns(source) {
  const found = [];
  const re = /\/((?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^\/\\\n*\[])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^\/\\\n\[])*)\/([a-z]*)/g;
  for (const m of source.matchAll(re)) found.push({ pattern: m[1], flags: m[2] });
  const str = /RegExp\s*\(\s*("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\$])*`)\s*(?:,\s*["'`]([a-z]*)["'`])?/g;
  for (const m of source.matchAll(str)) {
    try { found.push({ pattern: (0, eval)(m[1]), flags: m[2] ?? '' }); } catch {}
  }
  return found;
}

export function extractStrings(source) {
  const out = new Set();
  for (const m of source.matchAll(/"(?:\\.|[^"\\\n]){0,200}"|'(?:\\.|[^'\\\n]){0,200}'/g)) {
    try { out.add((0, eval)(m[0])); } catch {}
  }
  return [...out];
}

export const validFlags = f => /^(?!.*(.).*\1)[dgimsuvy]*$/.test(f) && !(f.includes('u') && f.includes('v'));

export const REFS = process.env.V8_REFS ?? join(process.env.HOME, 'Projects/v8-blood-refs');
export const corpusFiles = () => [
  ...walk(join(REFS, 'v8/test/mjsunit'), p => /regexp/.test(p.slice(REFS.length)) && /\.m?js$/.test(p)),
  ...walk(join(REFS, 'test262/test/built-ins/RegExp'), p => p.endsWith('.js')),
  ...walk(join(REFS, 'test262/test/language/literals/regexp'), p => p.endsWith('.js')),
];

export function corpusPatterns() {
  const seen = new Map();
  for (const f of corpusFiles()) {
    const src = readFileSync(f, 'utf8');
    const strings = extractStrings(src);
    for (const { pattern, flags } of extractPatterns(src)) {
      if (!validFlags(flags) || pattern.includes('\n')) continue;
      const k = flags + '/' + pattern;
      const e = seen.get(k);
      if (e) { e.files.push(f); for (const s of strings) if (e.strings.length < 60) e.strings.push(s); }
      else seen.set(k, { pattern, flags, files: [f], strings: strings.slice(0, 60) });
    }
  }
  return [...seen.values()];
}

export function rng(seed) {
  let s = seed >>> 0;
  return n => { s = (Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 12), 0x297a2d39); t = (t ^ (t >>> 15)) >>> 0; return t % n; };
}

// Random cases. `r` is a generator from rng().
export function generator(r) {
  const pick = a => a[r(a.length)];
  // Subjects made of the pattern's own characters, their case variants, and a few others.
  const EXTRA = ['a', 'b', 'c', 'A', 'B', '0', '1', ' ', '\n', '_', '-', 'k', 's', '\u017f', '\u212a', '\u00e9', '\u00c9', '\ud83d\ude00', '\ud83d', '\ude00', '\u03c3', '\u03c2'];
  function subjectFor(pattern, latin1) {
    const plain = [...pattern.replace(/\\[bBdDwWsSpPkqux]/g, '').replace(/[\\()[\]{}?*+|^$.]/g, '')];
    const pool = [...plain, ...plain.map(c => c.toLowerCase()), ...plain.map(c => c.toUpperCase()), ...EXTRA].filter(c => !latin1 || (c.length === 1 && c < '\u0100'));
    let s = '';
    const n = r(4) === 0 ? r(40) : r(12);
    for (let i = 0; i < n; i++) s += pick(pool);
    return s;
  }
  // Random patterns from a grammar, so that most are valid.
  const ATOMS = ['a', 'b', 'c', 'ab', 'abc', 'A', '0', '-', '_', '.', '.', '\\d', '\\D', '\\w', '\\W', '\\s', '\\S', 'k', 's', '\\u212a', '\\u017f', '\u00e9', '\u03c3', '\\n', 'aaaa', 'foobar', '\\ud83d\\ude00', '\\ud83d', '\\ude00', '\ud83d\ude00'];
  const CLASSES = ['[abc]', '[^abc]', '[a-z]', '[^a-z]', '[\\w-]', '[^\\s]', '[\\d_]', '[]', '[^]', '[^\\n]', '[ab]', '[k-s]', '[\u00e0-\u00ff]', '[\\ud83d\\ude00-\\ud83d\\ude4f]', '[^\\ud83d]', '[a\\ud83d]', '[\\ude00-\\uffff]', '[\\u0100-\\uffff]'];
  const UCLASSES = ['\\p{Lu}', '\\P{Lu}', '\\p{L}', '\\p{Emoji}', '[\\p{Ll}\\d]', '\\u{1f600}', '[^\\u{1f600}]', '[\\u{10000}-\\u{10ffff}]'];
  const VCLASSES = ['[\\w--\\d]', '[\\w&&[a-c]]', '[[a-c][x-z]]', '[^\\w--a]', '[\\q{ab|c|}]', '[\\q{abc|ab|a}b]', '\\p{RGI_Emoji}', '[\\p{L}--[a-z]]', '[^\\P{Lu}]'];
  const QUANT = ['*', '+', '?', '{2}', '{1,3}', '{0,2}', '{2,}', '{0}'];
  function gen(d, f, st) {
    const alts = 1 + (r(4) === 0 ? 1 + r(3) : 0);
    const out = [];
    for (let i = 0; i < alts; i++) {
      let s = '';
      const terms = r(8) === 0 ? 0 : 1 + r(4);
      for (let j = 0; j < terms; j++) s += term(d, f, st);
      out.push(s);
    }
    return out.join('|');
  }
  function term(d, f, st) {
    const k = r(20);
    if (k === 0) return pick(['^', '$', '\\b', '\\B']);
    if (k === 1 && st.groups > 0) return '\\' + (1 + r(st.groups));
    if (k === 2 && d > 0) return pick(['(?=', '(?!', '(?<=', '(?<!']) + gen(d - 1, f, st) + ')';
    let a;
    if (k <= 7 && d > 0) {
      const kind = r(5);
      if (kind === 0) a = '(?:' + gen(d - 1, f, st) + ')';
      else if (kind === 1) a = pick(['(?i:', '(?-i:', '(?s:', '(?m:', '(?-s:']) + gen(d - 1, f, st) + ')';
      else { st.groups++; a = '(' + gen(d - 1, f, st) + ')'; }
    } else if (k <= 10) {
      a = pick(f.includes('v') && r(2) ? VCLASSES : /[uv]/.test(f) && r(2) ? UCLASSES : CLASSES);
      if (f.includes('v') && a === '[\\w-]') a = '[\\w]';
    } else a = pick(ATOMS);
    if (r(3) === 0) a += pick(QUANT) + (r(3) === 0 ? '?' : '');
    return a;
  }
  const FLAGS = ['', '', 'i', 'u', 'v', 'iu', 'iv', 'm', 's', 'y', 'g', 'gi', 'gu', 'uy', 'ms', 'gs', 'im'];
  // Four subjects per pattern, half of them Latin-1.
  function cases(count, flagList = FLAGS) {
    const out = [];
    for (let i = 0; i < count; i++) {
      const flags = pick(flagList);
      const pattern = gen(3, flags, { groups: 0 });
      for (let j = 0; j < 4; j++) {
        const subject = subjectFor(pattern, j % 2 === 0);
        out.push({ pattern, flags, subject, lastIndex: /[gy]/.test(flags) ? r(subject.length + 1) : 0 });
      }
    }
    return out;
  }
  return { subjectFor, cases };
}

// Node's answer for every case, or null for cases that take Node more than 0.1 s: a vm timeout can interrupt a match
// that backtracks forever. Such cases are left out on both sides.
export function nodeAnswers(cases, answer) {
  const box = vm.createContext({ answer, list: [] });
  const script = new vm.Script('list.map(answer)');
  function answers(list, timeout) {
    box.list = list;
    try { return script.runInContext(box, { timeout }); } catch (e) {
      if (list.length === 1) return [null];
      const h = list.length >> 1;
      return [...answers(list.slice(0, h), 100), ...answers(list.slice(h), 100)];
    }
  }
  const all = [];
  for (let i = 0; i < cases.length; i += 256) all.push(...answers(cases.slice(i, i + 256), 1000));
  return all;
}

// A second opinion for mismatches. V8 14.6 (Node 26) has bugs that the reference version fixed: the unanchored search
// may start inside a surrogate pair or skip matches after a Boyer-Moore scan, and /iv ignores the case of single
// characters in \q{}. The same match asked in another way avoids them: sticky matches at each position that
// RegExpBuiltinExec would try, with \q{} written as a group.
export function referee(c) {
  let pattern = c.pattern;
  if (/i/.test(c.flags) && /v/.test(c.flags)) {
    pattern = pattern.replaceAll('[\\q{abc|ab|a}b]', '(?:abc|ab|[ab])').replaceAll('[\\q{ab|c|}]', '(?:ab|c|)');
  }
  let re;
  try { re = new RegExp(pattern, c.flags.replace(/[gyd]/g, '') + 'yd'); } catch (e) { return 'E ' + errorText(e, { pattern, flags: c.flags.replace(/[gyd]/g, '') + 'yd' }); }
  const unicode = /[uv]/.test(c.flags), s = c.subject;
  const pair = i => i > 0 && i < s.length && /[\ud800-\udbff]/.test(s[i - 1]) && /[\udc00-\udfff]/.test(s[i]);
  let i = /[gy]/.test(c.flags) ? c.lastIndex ?? 0 : 0;
  // A start inside a pair steps back to the lead surrogate, as every engine does.
  if (unicode && pair(i)) i--;
  for (; i <= s.length; i += unicode && pair(i + 1) ? 2 : 1) {
    re.lastIndex = i;
    const m = re.exec(s);
    if (m) return m.indices.map(x => x ? `${x[0]} ${x[1]}` : '-1 -1').join(' ');
    if (c.flags.includes('y')) break;
  }
  return 'null';
}

// Tests of V8 and test262 for bugs that were fixed after Node 26's V8. suite.mjs shows that they fail with Node's
// engine and pass with the port, so a mismatch on one of their patterns is expected.
const FIXED_LATER = [
  'v8/test/mjsunit/harmony/regexp-unicode-sets-class-string-disjunction.js',
  'v8/test/mjsunit/regexp-unicode-sets.js',
  'v8/test/mjsunit/regexp-boyer-moore-backtrack.js',
  'v8/test/mjsunit/regexp/unicode-negated-class-max-code-point.js',
  'v8/test/mjsunit/regress/regexp-489358153.js',
  'v8/test/mjsunit/regress/regress-regexp-lookbehind-sort-alternatives.js',
  'test262/test/built-ins/RegExp/unicodeSets',
];
export function fixedLaterPatterns() {
  const files = FIXED_LATER.flatMap(f => { const p = join(REFS, f); return statSync(p).isDirectory() ? walk(p, x => x.endsWith('.js')) : [p]; });
  return new Set(files.flatMap(f => extractPatterns(readFileSync(f, 'utf8')).map(x => x.pattern)));
}
