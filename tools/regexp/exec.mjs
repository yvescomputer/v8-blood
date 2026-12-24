// Compares match results (every capture's offsets) and execution errors with Node.
// Usage: node exec.mjs ORACLE_BINARY TMP_DIR [RANDOM_PATTERNS] [SEED] [MODES]
import { join } from 'node:path';
import vm from 'node:vm';
import { corpusPatterns, errorText, rng, runBloodSafe } from './lib.mjs';

const [bin, tmp, count = '40000', seed = '1', modes = 'exec,exec16,nopeep,noopt'] = process.argv.slice(2);
const r = rng(+seed);
const pick = a => a[r(a.length)];
let cases = [];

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

const corpus = process.env.CORPUS === '0' ? [] : corpusPatterns();
for (const c of corpus) {
  const subjects = new Set(['', 'a', ...c.strings.slice(0, 25)]);
  for (let i = 0; i < 4; i++) subjects.add(subjectFor(c.pattern, i % 2 === 0));
  for (const flags of new Set([c.flags, c.flags.includes('i') ? c.flags : c.flags + 'i', c.flags.replace(/[uv]/g, '') + 'u'])) {
    for (const subject of subjects) cases.push({ pattern: c.pattern, flags, subject, lastIndex: /[gy]/.test(flags) ? r(3) : 0 });
  }
}
let nCorpus = cases.length;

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
for (let i = 0; i < +count; i++) {
  const flags = pick(FLAGS);
  const pattern = gen(3, flags, { groups: 0 });
  for (let j = 0; j < 4; j++) {
    const subject = subjectFor(pattern, j % 2 === 0);
    cases.push({ pattern, flags, subject, lastIndex: /[gy]/.test(flags) ? r(subject.length + 1) : 0 });
  }
}

const t0 = performance.now();
const answer = c => {
  try {
    const re = new RegExp(c.pattern, c.flags.includes('d') ? c.flags : c.flags + 'd');
    re.lastIndex = c.lastIndex;
    const m = re.exec(c.subject);
    return m ? m.indices.map(x => x ? `${x[0]} ${x[1]}` : '-1 -1').join(' ') : 'null';
  } catch (e) { return 'E ' + errorText(e, { pattern: c.pattern, flags: c.flags.includes('d') ? c.flags : c.flags + 'd' }); }
};
// A vm timeout can interrupt a match that backtracks forever; such cases are left out on both sides.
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
const nCorpusAll = nCorpus;
cases = cases.filter((c, i) => all[i] !== null || (i < nCorpusAll && nCorpus--, false));
const want = all.filter(x => x !== null);
console.log(`${all.length - want.length} cases left out because Node needs more than 0.1 s for them`);
console.log(`node: ${cases.length} cases in ${((performance.now() - t0) / 1000).toFixed(1)} s, ${want.filter(x => x[0] !== 'n' && x[0] !== 'E').length} matches, ${want.filter(x => x[0] === 'E').length} errors`);
let failed = false;
for (const mode of modes.split(',')) {
  const got = runBloodSafe(bin, mode, cases, join(tmp, `exec-cases-${mode}.txt`));
  let bad = 0, badCorpus = 0;
  const show = [];
  cases.forEach((c, i) => {
    if (got[i] === want[i]) return;
    bad++; if (i < nCorpus) badCorpus++;
    show.push({ n: c.pattern.length + c.subject.length, t: `/${c.pattern}/${c.flags} lastIndex=${c.lastIndex} on ${JSON.stringify(c.subject)}\n   node:  ${want[i]}\n   blood: ${got[i]}` });
  });
  show.sort((a, b) => a.n - b.n);
  console.log(show.slice(0, +(process.env.SHOW ?? 25)).map(x => x.t).join('\n'));
  console.log(`${mode}: corpus patterns ${corpus.length} (${nCorpus} cases, ${badCorpus} mismatches), random patterns ${count} (${cases.length - nCorpus} cases, ${bad - badCorpus} mismatches)`);
  if (bad) failed = true;
}
process.exit(failed ? 1 : 0);
