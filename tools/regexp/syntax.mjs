// Compares pattern acceptance, capture counts, group names and error messages of the parser with Node.
// Usage: node syntax.mjs ORACLE_BINARY TMP_DIR [RANDOM_COUNT]
import { join } from 'node:path';
import { corpusPatterns, errorText, rng, runBlood } from './lib.mjs';

const [bin, tmp, count = '100000'] = process.argv.slice(2);
const FLAGS = ['', 'i', 'u', 'v', 'iu', 'iv', 'm', 's'];
const cases = [];
const corpus = corpusPatterns();
for (const c of corpus) for (const f of new Set([c.flags, ...FLAGS])) cases.push({ pattern: c.pattern, flags: f });
const nCorpus = cases.length;

const r = rng(12345);
const PIECES = ['a', 'b', '\\', '(', ')', '[', ']', '{', '}', '?', '*', '+', '|', '^', '$', '.', '-', '--', '&&', '&', ',', '1', '2',
  '0', '9', 'k', 'u', 'x', 'c', 'p', 'P', 'q', 'd', 'w', '<', '>', '=', '!', ':', '/', '(?:', '(?=', '(?!', '(?<=', '(?<!', '(?<a>', '(?<b>',
  '\\k<a>', '\\k<b>', '\\1', '\\2', '\\8', '\\08', '\\u{61}', '\\u0061', '\\u{110000}', '\\ud83d\\ude00', '\\x61', '\\cA', '\\c_', '\\p{L}',
  '\\P{Lu}', '\\p{Script=Greek}', '\\p{scx=Grek}', '\\p{RGI_Emoji}', '\\P{RGI_Emoji}', '\\p{gc=L}', '\\p{Any}', '\\p{ASCII}', '\\p{foo}', '\\q{ab|c}',
  '\\q{}', '\\d', '\\W', '\\s', '\\b', '\\B', '{1}', '{1,}', '{2,1}', '{,2}', '(?i:', '(?-i:', '(?m-s:', '(?-:', '(?ii:', '\u00e9', '\ud83d\ude00', '\ud83d', '\ude00',
  'a-z', '^a', '\\-', '\\/', '\\&', '\\~', '~~', 'S', '\\S', '[^', '{99999999999}', '(?<\\u0061>', '(?<\ud835\udc9c>', '(?<$_>', '(?<1>', '\\', '\\t', '\\0'];
for (let i = 0; i < +count; i++) {
  let p = '';
  const n = 1 + r(9);
  for (let j = 0; j < n; j++) p += PIECES[r(PIECES.length)];
  if (p.startsWith('*') || p === '') p = 'x' + p;
  cases.push({ pattern: p, flags: FLAGS[r(FLAGS.length)] });
}

const got = runBlood(bin, 'parse', cases, join(tmp, 'syntax-cases.txt'));
let bad = 0, badCorpus = 0;
const show = [];
cases.forEach((c, i) => {
  let want;
  try {
    new RegExp(c.pattern, c.flags);
    const m = new RegExp('(?:)|' + c.pattern, c.flags).exec('');
    want = 'ok ' + (m.length - 1);
    const names = m.groups ? Object.keys(m.groups) : [];
    want += '|' + names.sort().join(' ');
  } catch (e) { want = 'E ' + errorText(e, c); }
  let g = got[i] ?? '(missing)';
  if (g.startsWith('ok')) {
    const [, n, ...names] = g.split(' ');
    const set = new Set(names.map(x => String.fromCharCode(...x.split('=')[0].split('.').filter(Boolean).map(Number))));
    g = `ok ${n}|` + [...set].sort().join(' ');
  }
  if (g !== want) { bad++; if (i < nCorpus) badCorpus++; if (show.length < 40) show.push(`/${c.pattern}/${c.flags}\n   node:  ${want}\n   blood: ${g}`); }
});
console.log(show.join('\n'));
console.log(`syntax: corpus patterns ${corpus.length} (${nCorpus} cases, ${badCorpus} mismatches), random ${count} (${bad - badCorpus} mismatches)`);
process.exit(bad ? 1 : 0);
