// Compares all matches of global regexps (GlobalExecRunner) with Node's matchAll, and escaped sources with `source`.
// Usage: node global.mjs ORACLE_BINARY TMP_DIR [RANDOM_PATTERNS] [SEED] [MODES]
import { join } from 'node:path';
import { corpusPatterns, generator, nodeAnswers, referee, rng, runBloodSafe } from './lib.mjs';

const [bin, tmp, count = '20000', seed = '1', modes = 'exec,linear'] = process.argv.slice(2);
const r = rng(+seed);
const cases = generator(r).cases(+count, ['g', 'g', 'gi', 'gu', 'gv', 'giu', 'giv', 'gm', 'gs', 'gy']).map(c => ({ ...c, lastIndex: 0 }));
// Long subjects make the engines return several batches.
for (const pattern of ['', 'a', 'a*', 'b*', '(a)', '(b)*?', 'ab|a', '\\b', '(?:)', '.']) {
  for (const flags of ['g', 'gu']) for (const s of ['a', 'ab', 'aab ', '\u{1f600}b']) cases.push({ pattern, flags, lastIndex: 0, subject: s.repeat(200) });
}
let bad = 0;
function refereeAll(c) {
  let s = '', at = 0;
  while (at <= c.subject.length) {
    const a = nodeAnswers([{ ...c, lastIndex: at }], referee)[0];
    if (a === null || a === 'null') break;
    const o = a.split(' ').map(Number);
    s += a + ' ;';
    at = o[1] > o[0] ? o[1] : o[1] + (/[uv]/.test(c.flags) && c.subject.codePointAt(o[1]) > 0xffff ? 2 : 1);
  }
  return s;
}
function compare(name, cases, want, got) {
  let n = 0, wrong = 0, explained = 0;
  cases.forEach((c, i) => {
    if (want[i] === null) return;
    n++;
    if (want[i] === got[i]) return;
    if (c.subject !== undefined && refereeAll(c) === got[i]) { explained++; return; }
    if (wrong++ < +(process.env.SHOW ?? 10)) console.log(`${name} /${c.pattern}/${c.flags} on ${JSON.stringify(c.subject?.slice(0, 60))}\n   node:  ${want[i].slice(0, 200)}\n   blood: ${String(got[i]).slice(0, 200)}`);
  });
  bad += wrong;
  console.log(`${name}: ${n} cases, ${wrong + explained} mismatches, ${explained} of them Node bugs by its own sticky answers`);
}
const want = nodeAnswers(cases, c => {
  let re;
  try { re = new RegExp(c.pattern, c.flags + 'd'); } catch { return 'E'; }
  let s = '';
  for (const m of c.subject.matchAll(re)) s += m.indices.map(x => x ? `${x[0]} ${x[1]} ` : '-1 -1 ').join('') + ';';
  return s;
});
const kept = cases.filter((_, i) => want[i] !== null), answers = want.filter(x => x !== null);
for (const mode of modes.split(',')) {
  const got = runBloodSafe(bin, `global-${mode}`, kept, join(tmp, 'global-cases.txt')).map(x => x[0] === 'E' ? 'E' : x);
  compare(`global-${mode}`, kept, answers, got);
}
const sources = [...corpusPatterns(), ...cases, ...['/', '[/]', '\\/', 'a\nb', 'a\\\nb', '\r', '\u2028\\\u2029', '[\n/]', '\\\\/'].map(pattern => ({ pattern, flags: '' }))];
const units = s => { let o = ''; for (let i = 0; i < s.length; i++) o += s.charCodeAt(i) + ' '; return o; };
compare('source', sources, sources.map(c => { try { return units(new RegExp(c.pattern, c.flags).source); } catch { return null; } }), runBloodSafe(bin, 'source', sources, join(tmp, 'source-cases.txt')));
process.exit(bad ? 1 : 0);
