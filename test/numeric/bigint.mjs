// Differential tests of src/bigint against Node.
import { check, N, randomDouble, rand64, int, pick, hex, show, units, fromBits } from './lib.mjs';

const hx = (b) => b.toString(16);
// A BigInt of exactly `n` digits of 64 bits, from distributions that provoke carries.
function digits(n) {
  if (n <= 0) return 0n;
  const kind = int(5);
  let s = '';
  for (let i = 0; i < n; i++) {
    let d = rand64();
    if (kind === 1) d = pick([0n, 0xffffffffffffffffn]);
    if (kind === 2) d = pick([0n, 1n, 0xffffffffffffffffn, 0x8000000000000000n, d]);
    if (kind === 3) d = 0xffffffffffffffffn;
    if (kind === 4 && i > 0) d = 0n;
    s += d.toString(16).padStart(16, '0');
  }
  const r = BigInt('0x' + s) >> BigInt(int(3) ? int(64) : 0);
  return r;
}
const sign = (b) => (int(2) ? -b : b);
const small = () => sign(digits(1 + int(int(4) ? 4 : 40)));
const nz = (b) => b || 1n;

const bin = (op, f, gen, n) => check(op, n, () => {
  const [x, y] = gen();
  return [`${op}\t${hx(x)}\t${hx(y)}`, hx(f(x, y))];
});
const pair = () => { const x = small(); return [x, int(20) ? small() : int(2) ? x : -x]; };
bin('badd', (x, y) => x + y, pair, N);
bin('bsub', (x, y) => x - y, pair, N);
bin('band', (x, y) => x & y, pair, N);
bin('bor', (x, y) => x | y, pair, N);
bin('bxor', (x, y) => x ^ y, pair, N);
bin('bmul', (x, y) => x * y, pair, N);
const divPair = () => {
  const y = nz(small());
  if (int(3)) return [small(), y];
  return [y * small() + BigInt(int(3) - 1), y]; // quotients at the edge
};
bin('bdiv', (x, y) => x / y, divPair, N);
bin('bmod', (x, y) => x % y, divPair, N);
check('increment, decrement', N, () => { const x = digits(1 + int(8)), y = nz(digits(1 + int(8))); return [`bincdec\t${hx(x)}\t${hx(y)}`, `${hx(x + 1n)} ${hx(y - 1n)}`]; });
check('CachedMod', N, () => {
  const n = 2 + int(31);
  let y = digits(n) | (1n << BigInt(64 * n - 1 - int(64)));
  if (int(4) === 0) y = ((1n << BigInt(64 * n)) - ((rand64() >> BigInt(int(64))) || 1n)) / pick([1n, 2n, 3n, 4n]); // foldable
  if (hx(y).length <= 16 * (n - 1)) y |= 1n << BigInt(64 * (n - 1));
  let x = digits(n + int(n + 1)) | (1n << BigInt(64 * n - 1));
  if (int(4) === 0) x = y * digits(n) + BigInt(int(3));
  if (hx(x).length > 32 * n) x = BigInt.asUintN(128 * n, x) | (1n << BigInt(64 * n - 1));
  if (hx(x).length <= 16 * (n - 1)) x |= 1n << BigInt(64 * n - 1);
  return [`bcachedmod\t${hx(x)}\t${hx(y)}`, hx(x % y)];
});
const width = (x) => (int(4) ? 1 + int(300) : Math.max(1, hx(x).replace('-', '').length * 4 + int(9) - 6));
const powerish = () => (int(3) ? small() : sign((1n << BigInt(int(300))) + BigInt(int(3) - 1)));
check('asIntN', N, () => { const x = powerish(), n = width(x); return [`basint\t${hx(x)}\t${n}`, hx(BigInt.asIntN(n, x))]; });
check('asUintN', N, () => { const x = powerish(), n = width(x); return [`basuint\t${hx(x)}\t${n}`, hx(BigInt.asUintN(n, x))]; });
const shift = () => pick([int(64), 64 * int(5), int(400), int(3000)]);
check('<<', N, () => { const x = powerish(), n = shift(); return [`bshl\t${hx(x)}\t${n}`, hx(x << BigInt(n))]; });
check('>>', N, () => { const x = powerish(), n = shift(); return [`bshr\t${hx(x)}\t${n}`, hx(x >> BigInt(n))]; });
check('Number(bigint)', N, () => {
  let x = int(3) ? sign(digits(1 + int(17))) : powerish();
  if (int(3) === 0) x = sign(((((1n << 53n) | (rand64() >> 11n)) << 1n) | 1n) << BigInt(int(200))) + BigInt(int(3) - 1); // ties
  return [`bnumber\t${hx(x)}`, show(Number(x))];
});
check('BigInt(number)', N, () => { const x = Math.trunc(randomDouble()) + 0; return [`bfromnumber\t${hex(x)}`, hx(BigInt(x))]; });
check('bigint <=> number', N, () => {
  const y = int(50) ? randomDouble() : pick([NaN, Infinity, -Infinity, -0]);
  let x = small();
  if (int(3) && Number.isFinite(y)) x = BigInt(Math.trunc(y)) + BigInt(int(3) - 1);
  return [`bcmpnumber\t${hx(x)}\t${hex(y)}`, Number.isNaN(y) ? 'nan' : x < y ? '-1' : x > y ? '1' : '0'];
});
const nonTen = () => { const r = 2 + int(35); return r; };
check('toString(radix)', N, () => { const x = small(), r = int(2) ? 10 : nonTen(); return [`btostring\t${hx(x)}\t${r}`, x.toString(r)]; });
check('toString, classic algorithm', N, () => { const x = small(), r = int(2) ? 10 : nonTen(); return [`bclassic\t${hx(x)}\t${r}`, x.toString(r)]; });
const chars = (n, set) => Array.from({ length: n }, () => pick(set)).join('');
const SETS = { 10: ['', '0123456789'], 16: ['0x', '0123456789abcdefABCDEF'], 8: ['0o', '01234567'], 2: ['0B', '01'] };
check('BigInt(string)', N, () => {
  const [prefix, set] = SETS[pick([10, 10, 16, 8, 2])];
  let s = pick(['', '', ' ', '\n\u2029']) + pick(['', '', '', '-', '+']) + prefix + pick(['', '', '000']) +
    chars(int(5) ? int(60) : int(1200), set) + pick(['', '', '', ' ', '\u3000', 'n', '.', 'e1', '9', '_1', 'g', '\u0131']);
  let want;
  try { want = hx(BigInt(s)); } catch { want = 'junk'; }
  return [`bparse\t${units(s)}`, want];
});

// Large operands: every algorithm and the thresholds between them.
const EDGES = [33, 34, 35, 56, 57, 58, 114, 115, 209, 210, 211, 419, 719, 720, 721, 1440, 2000, 3333];
const size = (max) => Math.min(max, int(2) ? pick(EDGES) + int(3) - 1 : 1 + int(int(2) ? 500 : max));
const L = Math.ceil(N / 40);
bin('bmul', (x, y) => x * y, () => [sign(digits(size(3000))), sign(digits(size(3000)))], L);
bin('bdiv', (x, y) => x / y, () => [sign(digits(size(3000))), nz(sign(digits(size(1500))))], L);
bin('bmod', (x, y) => x % y, () => { const y = nz(digits(size(1200))); return int(3) ? [digits(size(3000)), y] : [y * digits(size(800)) + BigInt(int(3) - 1), y]; }, L);
check('square', L, () => { const x = digits(size(3000)); return [`bmul\t${hx(x)}\t${hx(x)}`, hx(x * x)]; });
check('toString(radix), large', L, () => { const x = sign(digits(size(1500))), r = int(2) ? 10 : nonTen(); return [`btostring\t${hx(x)}\t${r}`, x.toString(r)]; });
check('BigInt(string), large', L, () => {
  const [prefix, set] = SETS[pick([10, 10, 10, 16, 8, 2])];
  const s = prefix + (int(4) ? chars(1 + int(20000), set) : pick(['9', '1']) .repeat(1 + int(20000)).replace(/9/g, set.at(-1)));
  return [`bparse\t${units(s)}`, hx(BigInt(s))];
});

// About 100,000 digits of 64 bits, where Barrett division and deep FFTs run.
const H = Number(process.env.HUGE ?? 12);
const huge = () => 13000 + int(90000);
bin('bmul', (x, y) => x * y, () => [digits(huge()), digits(huge())], H);
bin('bmul', (x, y) => x * y, () => [digits(100000), digits(pick([700, 900, 5000]))], H);
bin('bdiv', (x, y) => x / y, () => [digits(huge() + 13000), digits(pick([13000, 13001, 14000, 20000, 60000]))], H);
bin('bmod', (x, y) => x % y, () => [digits(huge() + 13000), digits(pick([13000, 13001, 14000, 20000, 60000]))], H);
check('toString, 100,000 digits', H, () => { const x = digits(pick([5000, 20000, 60000, 100000])), r = pick([10, 10, 3, 36, 16]); return [`btostring\t${hx(x)}\t${r}`, x.toString(r)]; });
check('BigInt(string), 1,000,000 characters', H, () => { const s = chars(100000 + int(900000), '0123456789'); return [`bparse\t${units(s)}`, hx(BigInt(s))]; });
