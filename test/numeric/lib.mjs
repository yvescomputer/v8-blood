// Shared helpers of the differential tests: seeded randomness, encodings, and the runner that pipes
// cases through the Blood driver and compares.
import { spawnSync } from 'node:child_process';

const DRIVER = process.env.DIFFTEST ?? new URL('../../out/difftest', import.meta.url).pathname;
const f64 = new Float64Array(1);
const u64 = new BigUint64Array(f64.buffer);

// xorshift128+, seeded so that failures reproduce.
let s0 = BigInt(process.env.SEED ?? 1) * 0x9e3779b97f4a7c15n & 0xffffffffffffffffn, s1 = 0x2545f4914f6cdd1dn;
export function rand64() {
  let a = s0;
  const b = s1;
  s0 = b;
  a = BigInt.asUintN(64, a ^ (a << 23n));
  a ^= a >> 17n;
  a ^= b ^ (b >> 26n);
  s1 = a;
  return BigInt.asUintN(64, a + b);
}
export const rand = () => Number(rand64() >> 11n) / 2 ** 53;
export const int = (n) => Math.floor(rand() * n);
export const pick = (xs) => xs[int(xs.length)];
export const bits = (x) => { f64[0] = x; return u64[0]; };
export const fromBits = (b) => { u64[0] = BigInt.asUintN(64, b); return f64[0]; };
export const hex = (x) => bits(x).toString(16).padStart(16, '0');
export const show = (x) => (Number.isNaN(x) ? 'nan' : hex(x));
export function units(s) {
  let r = '';
  for (let i = 0; i < s.length; i++) r += s.charCodeAt(i).toString(16).padStart(4, '0');
  return r;
}

const SPECIAL = [
  0, 1, 0.5, 0.1, 0.3, 1 / 3, 2 / 3, 5e-324, 1e-323, 2.225073858507201e-308, 2.2250738585072014e-308,
  Number.MAX_VALUE, 1e21, 1e20, 999999999999999900000, 1e22, 1e23, 1e-6, 1e-7, 1e-5, 123456789012345680000,
  2 ** 31, 2 ** 31 - 1, 2 ** 32, 2 ** 32 - 1, 2 ** 53, 2 ** 53 - 1, 2 ** 53 + 2, 2 ** 63, 2 ** 64, 4.35, 1.005, 1.45,
  0.000001, 0.0000015, 25, 35, 0.5, 1.5, 2.5, 1e-10, 1e100, 9.5, 99.5, 0.95, 0.995, 65504, 65520, 65519.99, 2 ** -24, 2 ** -25,
  3.4028235677973366e38, 3.4028235677973362e38, 3.4028234663852886e38, 7.006492321624085e-46, 1.401298464324817e-45,
];

// A finite double, drawn from one of several distributions.
export function randomDouble() {
  let x;
  do {
    switch (int(9)) {
      case 0: case 1: x = fromBits(rand64()); break;
      case 2: x = fromBits(rand64() >> BigInt(12 + int(52))); break;                         // subnormals
      case 3: x = Number(rand64() >> BigInt(int(64))) * 2 ** (int(200) - 100); break;         // short significands
      case 4: x = Number((rand64() >> BigInt(int(64))).toString() + 'e' + (int(60) - 40)); break; // short decimals
      case 5: x = int(1e9) / 10 ** int(10); break;
      case 6: x = fromBits(bits(2 ** (int(2098) - 1074)) + BigInt(int(5) - 2)); break;        // around powers of two
      case 7: x = (2 * int(2 ** 20) + 1) / 2 ** (1 + int(30)); break;                         // exact halfway decimals
      default: x = fromBits(bits(pick(SPECIAL)) + BigInt(int(3) - 1));
    }
  } while (!Number.isFinite(x));
  return int(4) === 0 ? -x : x;
}

let failed = 0;
// Runs cases `[input line, expected output line]` from an array, or `n` of them from a generator.
export function check(name, source, make, cmp = (got, want) => got === want) {
  const t = Date.now();
  const n = make ? source : source.length;
  let bad = 0, crash = '';
  const badZones = new Map(); // of dates
  for (let from = 0; from < n && !crash; from += 50000) {
    const cases = make ? Array.from({ length: Math.min(50000, n - from) }, make) : source.slice(from, from + 50000);
    const r = spawnSync(DRIVER, { input: cases.map((c) => c[0]).join('\n') + '\n', maxBuffer: 2 ** 31 });
    const got = r.stdout.toString('latin1').split('\n');
    for (let i = 0; i < cases.length; i++) {
      if (got[i] !== undefined && cmp(got[i], cases[i][1])) continue;
      const zone = cases.slice(0, i).findLast((c) => c[0].startsWith('zone\t'));
      if (zone) badZones.set(zone[0].slice(5), (badZones.get(zone[0].slice(5)) ?? 0) + 1);
      if (bad++ < (process.env.SHOW ?? 3)) console.log(`${zone ? `  ${zone[0]}\n` : ''}  ${cases[i][0].slice(0, 200)}\n    got  ${String(got[i]).slice(0, 200)}\n    want ${cases[i][1].slice(0, 200)}`);
    }
    if (r.status !== 0) crash = `  driver exited with ${r.status ?? r.signal}: ${r.stderr.toString().slice(0, 500)}`;
  }
  if (crash) console.log(crash);
  if (bad || crash) failed = 1;
  if (badZones.size) console.log(`  ${badZones.size} zones: ${[...badZones].map((z) => z.join(' ')).slice(0, 40).join(', ')}`);
  console.log(`${name}: ${n} cases, ${bad} mismatches (${Date.now() - t} ms)`);
}
process.on('exit', () => { process.exitCode ||= failed; });
export const N = Number(process.env.N ?? 200000);
