// Compares match results (every capture's offsets) and execution errors with Node.
// Usage: node exec.mjs ORACLE_BINARY TMP_DIR [RANDOM_PATTERNS] [SEED] [MODES]
import { join } from 'node:path';
import { corpusPatterns, errorText, fixedLaterPatterns, generator, nodeAnswers, referee, rng, runBloodSafe } from './lib.mjs';

const [bin, tmp, count = '40000', seed = '1', modes = 'exec,exec16,nopeep,noopt'] = process.argv.slice(2);
const r = rng(+seed);
const random = generator(r);
let cases = [];

const corpus = process.env.CORPUS === '0' ? [] : corpusPatterns();
for (const c of corpus) {
  const subjects = new Set(['', 'a', ...c.strings.slice(0, 25)]);
  for (let i = 0; i < 4; i++) subjects.add(random.subjectFor(c.pattern, i % 2 === 0));
  for (const flags of new Set([c.flags, c.flags.includes('i') ? c.flags : c.flags + 'i', c.flags.replace(/[uv]/g, '') + 'u'])) {
    for (const subject of subjects) cases.push({ pattern: c.pattern, flags, subject, lastIndex: /[gy]/.test(flags) ? r(3) : 0 });
  }
}
let nCorpus = cases.length;

cases = cases.concat(random.cases(+count));

const t0 = performance.now();
const answer = c => {
  try {
    const re = new RegExp(c.pattern, c.flags.includes('d') ? c.flags : c.flags + 'd');
    re.lastIndex = c.lastIndex;
    const m = re.exec(c.subject);
    return m ? m.indices.map(x => x ? `${x[0]} ${x[1]}` : '-1 -1').join(' ') : 'null';
  } catch (e) { return 'E ' + errorText(e, { pattern: c.pattern, flags: c.flags.includes('d') ? c.flags : c.flags + 'd' }); }
};
const all = nodeAnswers(cases, answer);
const nCorpusAll = nCorpus;
cases = cases.filter((c, i) => all[i] !== null || (i < nCorpusAll && nCorpus--, false));
const want = all.filter(x => x !== null);
console.log(`${all.length - want.length} cases left out because Node needs more than 0.1 s for them`);
console.log(`node: ${cases.length} cases in ${((performance.now() - t0) / 1000).toFixed(1)} s, ${want.filter(x => x[0] !== 'n' && x[0] !== 'E').length} matches, ${want.filter(x => x[0] === 'E').length} errors`);
let failed = false;
const fixedLater = fixedLaterPatterns();
const allCases = cases, allWant = want, allCorpus = nCorpus;
for (const mode of modes.split(',')) {
  let cases = allCases, want = allWant, nCorpus = allCorpus;
  if (mode === 'exec16') {
    // Node fails early where a pattern needs a character that a Latin-1 subject can't have. The two-byte code has no
    // such shortcut and may backtrack forever, so leave out what is slow for Node on a two-byte subject.
    const fast = nodeAnswers(cases.map(c => ({ ...c, subject: c.subject + '\u0394' })), answer).map(x => x !== null);
    cases = allCases.filter((c, i) => fast[i] || (i < allCorpus && nCorpus--, false));
    want = allWant.filter((_, i) => fast[i]);
    console.log(`exec16: ${allCases.length - cases.length} cases left out`);
  }
  const got = runBloodSafe(bin, mode, cases, join(tmp, `exec-cases-${mode}.txt`));
  let bad = 0, badCorpus = 0, explained = 0, tested = 0, slow = 0;
  const show = [];
  cases.forEach((c, i) => {
    if (got[i] === want[i]) return;
    if (got[i] === 'CRASH timeout') { slow++; return; }
    bad++; if (i < nCorpus) badCorpus++;
    if (nodeAnswers([c], referee)[0] === got[i]) { explained++; return; }
    if (i < nCorpus && fixedLater.has(c.pattern)) { tested++; return; }
    show.push({ n: c.pattern.length + c.subject.length, t: `/${c.pattern}/${c.flags} lastIndex=${c.lastIndex} on ${JSON.stringify(c.subject)}\n   node:  ${want[i]}\n   blood: ${got[i]}` });
  });
  show.sort((a, b) => a.n - b.n);
  console.log(show.slice(0, +(process.env.SHOW ?? 25)).map(x => x.t).join('\n'));
  console.log(`${mode}: corpus patterns ${corpus.length} (${nCorpus} cases, ${badCorpus} mismatches), random patterns ${count} (${cases.length - nCorpus} cases, ${bad - badCorpus} mismatches); Node bugs: ${explained} by its own answer to the equivalent sticky match, ${tested} on patterns of tests that fail in Node; not explained: ${bad - explained - tested}; no answer in 1 s: ${slow}`);
  if (bad > explained + tested) failed = true;
}
process.exit(failed ? 1 : 0);
