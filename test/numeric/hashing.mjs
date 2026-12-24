// Math.random against Node under --random-seed, and rapidhash against the C++ original if
// out/oracle/hash has been built from it.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { check, N, rand64, int, show } from './lib.mjs';

const seeds = Array.from({ length: 40 }, (_, i) => (i < 5 ? i + 1 : int(2 ** 31) + 1));
const COUNT = Math.ceil(N / 40 / 64) * 64;
check(`Math.random (${COUNT} numbers a seed)`, seeds.map((s) => {
  const js = `const f=new Float64Array(1),u=new BigUint64Array(f.buffer);let r='';for(let i=0;i<${COUNT};i++){f[0]=Math.random();r+=u[0].toString(16).padStart(16,'0')+' '}process.stdout.write(r)`;
  const got = spawnSync(process.execPath, [`--random-seed=${s}`, '-e', js], { maxBuffer: 2 ** 28 }).stdout.toString().trim().split(' ');
  // Node 26's V8 14.6 fills a cache with 64 numbers and hands them out last to first. V8 16.2, the
  // version ported, does so on 32-bit platforms only.
  let want = '';
  for (let i = 0; i < COUNT; i += 64) want += got.slice(i, i + 64).reverse().join(' ') + ' ';
  return [`random\t${s}\t${COUNT}`, want];
}));
const oracle = new URL('../../out/oracle/hash', import.meta.url).pathname;
if (existsSync(oracle)) {
  const lines = Array.from({ length: N }, () => {
    let h = '';
    for (let n = int(8) ? int(20) : int(200); n > 0; n--) h += int(256).toString(16).padStart(2, '0');
    return `rapidhash\t${h}\t${(rand64() >> BigInt(int(64))).toString(16)}`;
  });
  const want = spawnSync(oracle, { input: lines.join('\n') + '\n', maxBuffer: 2 ** 28 }).stdout.toString().split('\n');
  check('rapidhash and secrets', lines.map((l, i) => [l, want[i]]));
}
