// Compares execution speed with Node: node bench.mjs ORACLE_BINARY TMP_DIR. Compilation is not counted. Node runs as
// bytecode interpreter (--regexp-interpret-all) and with native code.
import { execFileSync, spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { caseLine } from './lib.mjs';

const text = ('The quick brown fox jumps over the lazy dog, 42 times at 12:34:56 on 2024-01-15. '
  + 'Contact john.smith@example.com or https://example.org/a/b?c=d for "details". Sherlock Holmes, Watson. ').repeat(400);
const CASES = [
  ['rare literal', 'Moriarty', 'g', text],
  ['literal', 'Holmes', 'g', text],
  ['alternation', 'Sherlock|Watson|Holmes|details', 'g', text],
  ['ignore case', 'sherlock', 'gi', text],
  ['class run', '[a-zA-Z]+', 'g', text],
  ['email', '[\\w.+-]+@[\\w-]+\\.[\\w.-]+', 'g', text],
  ['date groups', '(\\d{4})-(\\d{2})-(\\d{2})', 'g', text],
  ['uri', '(https?)://([^/\\s]+)(/[^?\\s]*)?(\\?\\S*)?', 'g', text],
  ['lazy to end', '".*?"', 'g', text],
  ['anchored word', '\\b\\w+ing\\b', 'g', text],
  ['lookbehind', '(?<=at )\\d+', 'g', text],
  ['back reference', '(\\w)\\1', 'g', text],
  ['unicode property', '\\p{Lu}\\p{Ll}+', 'gu', text + '\u0394'],
  ['nested quantifier', '(a+)+b', '', 'a'.repeat(22)],
  ['backtrack', '(x+x+)+y', '', 'x'.repeat(20)],
  ['trailing space', '\\s+$', '', (' '.repeat(100) + 'a').repeat(100)],
].map(([name, pattern, flags, subject]) => ({ name, pattern, flags, subject }));

if (process.argv[2] === 'node') {
  for (const c of CASES) {
    const run = () => { let n = 0; const re = new RegExp(c.pattern, c.flags); if (!re.global) return +re.test(c.subject); while (re.exec(c.subject)) n++; return n; };
    run(); run();
    let rounds = 0; const t = performance.now(); let n;
    while (performance.now() - t < 200) { n = run(); rounds++; }
    console.log(((performance.now() - t) * 1e6 / rounds).toFixed(0), n);
  }
} else {
  const [bin, tmp] = process.argv.slice(2);
  const file = join(tmp, 'bench-cases.txt');
  writeFileSync(file, CASES.map(caseLine).join('\n') + '\n');
  const parse = s => s.trim().split('\n').map(l => l.split(' ').map(Number));
  const blood = parse(execFileSync(bin, ['bench', 'exec', file, '20'], { encoding: 'utf8' }));
  const node = f => parse(spawnSync(process.execPath, [...f, process.argv[1], 'node'], { encoding: 'utf8' }).stdout);
  const interpreted = node(['--regexp-interpret-all']), native = node(['--no-regexp-tier-up']);
  console.log('case'.padEnd(20), 'matches', 'blood us'.padStart(12), 'node int us'.padStart(12), 'node jit us'.padStart(12), 'blood/int'.padStart(10));
  CASES.forEach((c, i) => {
    if (blood[i][1] !== native[i][1]) console.log('MATCH COUNT DIFFERS', blood[i], native[i]);
    console.log(c.name.padEnd(20), String(blood[i][1]).padStart(7), ...[blood, interpreted, native].map(x => (x[i][0] / 1000).toFixed(1).padStart(12)), (blood[i][0] / interpreted[i][0]).toFixed(2).padStart(10));
  });
}
