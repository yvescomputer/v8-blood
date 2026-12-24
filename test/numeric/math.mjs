// The functions of Math, against the C++ library that V8 16.2 uses for them (out/oracle/libm, built
// by test/numeric/oracle/build.sh) and against Node.
//
// Node 26 has V8 14.6, whose functions are the older fdlibm ones. They aren't correctly rounded, so
// that comparison allows a few units in the last place and reports how many results differ at all.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { check, N, rand, rand64, int, pick, bits, fromBits, hex, show, randomDouble } from './lib.mjs';

const oracle = new URL('../../out/oracle/libm', import.meta.url).pathname;
const only = process.argv.slice(2);
const near = (x) => fromBits(bits(x) + BigInt(int(9) - 4));
const uniform = (r) => (rand() * 2 - 1) * r;
const magnitude = (lo, hi) => (int(2) ? -1 : 1) * (1 + rand()) * 2 ** (lo + int(hi - lo));
const ordinal = (x) => { const b = BigInt.asIntN(64, bits(x)); return b < 0n ? -(2n ** 63n) - b : b; };

const trig = () => {
  switch (int(8)) {
    case 0: return randomDouble();
    case 1: return uniform(1);
    case 2: return uniform(65536);
    case 3: return uniform(1e9);
    case 4: return near(int(1e6) * Math.PI / pick([1, 2, 4, 128]));
    case 5: return magnitude(-30, 0);
    case 6: return magnitude(0, 1023);
    default: return uniform(7);
  }
};
const unit = () => pick([() => uniform(1), () => near(pick([0.5, -0.5, 1, -1])), () => magnitude(-60, 0), () => 1 - 2 ** (-int(50) - 1) * rand(), randomDouble])();
const expo = () => pick([() => uniform(750), () => uniform(1), () => magnitude(-60, 0), () => -745 + 40 * rand(), () => 709 + rand(), () => near(int(1500) - 750),
  () => near((int(2000) - 1000) * Math.LN2), () => near((int(256000) - 128000) * Math.LN2 / 128), randomDouble])();
const loga = () => pick([() => Math.abs(randomDouble()), () => rand() * 4, () => 1 + uniform(2 ** -int(50)), () => near(10 ** (int(40) - 15)), () => 2 ** (int(2098) - 1074),
  () => int(1e6), randomDouble])();
const log1 = () => pick([loga, () => uniform(1), () => magnitude(-60, 0), () => -1 + rand() * 2 ** -int(50), () => near(int(200) / 128)])();
const any = () => pick([randomDouble, () => uniform(100), () => uniform(2), () => magnitude(-60, 60), () => int(1000) ** 3, () => near(int(200) / 16)])();
const one = {
  exp2: () => pick([() => uniform(1080), () => near(int(2200) - 1100), () => magnitude(-60, 0), randomDouble])(),
  exp10: () => pick([() => uniform(330), () => near(int(700) - 350), () => magnitude(-60, 0), randomDouble])(),
  sin: trig, cos: trig, tan: trig, asin: unit, acos: unit, atan: any, exp: expo, expm1: expo, log: loga, log2: loga, log10: loga, log1p: log1,
  cbrt: any, sinh: expo, cosh: expo, tanh: any, asinh: any, acosh: loga, atanh: unit,
};
const SPECIAL = [0, -0, Infinity, -Infinity, NaN, 1, -1, 5e-324, -5e-324, Number.MAX_VALUE, -Number.MAX_VALUE, 0.5, -0.5, 2, -2, 3, -3, 2 ** 53, -(2 ** 53), 2 ** 31];
const base = () => pick([randomDouble, () => rand() * 10, () => 1 + uniform(2 ** -int(50)), () => int(100), () => 2 ** (int(200) - 100), () => -int(20), () => pick(SPECIAL)])();
const exponent = () => pick([randomDouble, () => uniform(300), () => uniform(3), () => int(60) - 30, () => (int(60) - 30) / 2, () => uniform(1e6), () => pick(SPECIAL)])();
const two = { atan2: () => [any(), pick([any, any, () => pick(SPECIAL)])()], pow: () => pick([() => [base(), exponent()], powHard])() };
// Results at the ends of the range, subnormal results, exact ones and those halfway between two numbers.
const powHard = () => {
  const x = pick([() => rand() * 10, () => 1 + uniform(2 ** -int(40)), () => 2 ** (int(200) - 100) * (1 + rand())])();
  switch (int(6)) {
    case 0: return [x, 1024 / Math.log2(x) * (1 + uniform(2 ** -int(50)))];
    case 1: return [x, -(1022 + 54 * rand()) / Math.log2(x)];
    case 2: return [x, -1074.5 / Math.log2(x) * (1 + uniform(2 ** -int(50)))];
    case 3: return [(int(1000) + 1) * 2 ** (int(40) - 20), int(36)];
    case 4: { const n = int(500) + 1, k = int(5) + 1; return [n ** 2 * 2 ** (2 * (int(20) - 10)), int(16) + pick([0.5, 0.25, 0.75, 0.125])]; }
    default: return [near(1), uniform(2 ** int(60))];
  }
};

function run(name, args) {
  if (only.length && !only.includes(name)) return;
  const cases = [];
  const pairs = args.length === 2;
  for (const a of SPECIAL) for (const b of pairs ? SPECIAL : [0]) cases.push([a, b]);
  while (cases.length < N) cases.push(args());
  const line = ([a, b]) => `${hex(a)}\t${hex(b)}`;
  // V8's own wrappers, which the library doesn't have, are left to Node.
  if (existsSync(oracle) && !['asinh', 'acosh', 'atanh'].includes(name)) {
    const op = name === 'pow' ? 'rawpow' : name;
    const want = spawnSync(oracle, { input: cases.map((c) => `${name}\t${line(c)}`).join('\n') + '\n', maxBuffer: 2 ** 30 }).stdout.toString().split('\n');
    check(`${name} = C++`, cases.map((c, i) => [`m_${op}\t${line(c)}`, want[i]]));
  }
  if (!Math[name]) return;
  let differ = 0, worst = 0;
  check(`${name} ~ Node`, cases.map((c) => [`m_${name}\t${line(c)}`, show(Math[name](...(pairs ? c : [c[0]])))]), undefined, (got, want) => {
    if (got === want) return true;
    if (got === 'nan' || want === 'nan') return false;
    differ++;
    const d = Number(ordinal(fromBits(BigInt('0x' + got))) - ordinal(fromBits(BigInt('0x' + want))));
    worst = Math.max(worst, Math.abs(d));
    return Math.abs(d) <= 4;
  });
  console.log(`  (${differ} within 4 ulp of Node's but not equal; largest difference ${worst} ulp)`);
}
for (const [name, gen] of Object.entries(one)) run(name, () => [gen(), 0]);
for (const [name, gen] of Object.entries(two)) { const f = () => gen(); Object.defineProperty(f, 'length', { value: 2 }); run(name, f); }
