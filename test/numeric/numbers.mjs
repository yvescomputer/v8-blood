// Differential tests of src/numbers against Node.
import { check, N, randomDouble, rand64, int, pick, hex, show, units, fromBits, bits } from './lib.mjs';

check('Number::toString', N, (() => { const x = randomDouble(); return [`tostring\t${hex(x)}`, String(x)]; }));
check('shortest digits (bignum, Grisu3 and Dragonbox agree)', N, (() => {
  let x = Math.abs(randomDouble()) || 1;
  const [m, e] = x.toExponential().split('e');
  return [`shortest\t${hex(x)}`, `${m.replace('.', '')} ${Number(e) + 1}`];
}));
check('toFixed', N, (() => {
  const x = randomDouble(), f = int(3) ? int(12) : int(101);
  return [`tofixed\t${hex(x)}\t${f}`, x.toFixed(f)];
}));
check('toPrecision', N, (() => {
  const x = randomDouble(), p = int(3) ? 1 + int(21) : 1 + int(100);
  return [`toprecision\t${hex(x)}\t${p}`, x.toPrecision(p)];
}));
check('toExponential', N, (() => {
  const x = randomDouble();
  if (int(5) === 0) return [`toexponential\t${hex(x)}\t`, x.toExponential()];
  const f = int(3) ? int(21) : int(101);
  return [`toexponential\t${hex(x)}\t${f}`, x.toExponential(f)];
}));
check('toString(radix)', N, (() => {
  const x = randomDouble() || 1;
  let r = 2 + int(35);
  if (r === 10) r = 36;
  return [`toradix\t${hex(x)}\t${r}`, x.toString(r)];
}));

const digits = (n, set = '0123456789') => Array.from({ length: n }, () => pick(set)).join('');
const SPACE = ['', '', '', ' ', '\t\n', '\u00a0', '\u2028', '\ufeff', '\u3000 '];
function halfway() {
  // The exact decimal expansion of the midpoint between two doubles, perhaps nudged.
  const b = (rand64() & 0x7fffffffffffffffn) % 0x7fe0000000000000n;
  let e = Number(b >> 52n), m = b & 0xfffffffffffffn;
  if (e) m |= 1n << 52n; else e = 1;
  m = 2n * m + 1n;
  e -= 1076;
  let s;
  if (e >= 0) s = (m << BigInt(e)).toString() + (int(2) ? '.' : '');
  else {
    const d = (m * 5n ** BigInt(-e)).toString().padStart(-e + 1, '0');
    s = d.slice(0, e) + '.' + d.slice(e);
  }
  switch (int(4)) {
    case 0: return s;
    case 1: return s.includes('.') ? s + '0'.repeat(int(30)) + '1' : s + '.0001';
    case 2: { // one less in the last digit
      const i = s.search(/[1-9][^1-9]*$/);
      return s.slice(0, i) + String(s[i] - 1) + s.slice(i + 1).replace(/0/g, '9');
    }
    default: return s.slice(0, 20 + int(800));
  }
}
function numeric() {
  switch (int(11)) {
    case 0: return String(randomDouble());
    case 1: return randomDouble().toExponential(int(30));
    case 2: return digits(1 + int(40)) + '.' + digits(int(40));
    case 3: return digits(1 + int(25)) + 'e' + pick(['', '+', '-']) + int(330);
    case 4: return '0.' + '0'.repeat(int(350)) + digits(1 + int(30)) + pick(['', 'e' + int(400), 'E-' + int(20)]);
    case 5: return halfway();
    case 6: return pick(['0x', '0X']) + digits(1 + int(30), '0123456789abcdefABCDEF');
    case 7: return pick(['0b', '0B', '0o', '0O']) + digits(1 + int(120), '01');
    case 8: return pick(['0x1', '0b1', '0o1']) + digits(int(20), '01') + pick(['', '1' + '0'.repeat(int(70)), '1' + '0'.repeat(int(70)) + '1']);
    case 9: return pick(['Infinity', '-Infinity', '+Infinity', 'Infinit', 'Infinityx', 'NaN', '', '.', '-', '+', '+.', '-.5', '5.', '0x', '0b', '0o7', '0b2',
      '00012', '1e', '1e+', '1_000', '--1', '+-1', '1 2', '0x1.8', 'e5', '.e1', '-0', '-0x10', '1e1000', '1e-1000', '0e999999999999999999999', '1e99999999999999999999', '\u0661']);
    default: return digits(int(12), '0123456789.eE+-xX ');
  }
}
const wrap = (s) => pick(SPACE) + s + pick(SPACE) + (int(12) ? '' : pick(['x', 'n', ' 1', '\0', '\u1234']));
check('Number(string)', N, (() => { const s = wrap(numeric()); return [`number\t${units(s)}`, show(Number(s))]; }));
check('parseFloat', N, (() => {
  const s = pick(SPACE) + pick(['', '', '-', '+']) + numeric() + pick(['', 'e', 'px', '.', '..', ' 1', '\u1234']);
  return [`parsefloat\t${units(s)}`, show(parseFloat(s))];
}));
check('Number(halfway decimals)', N, (() => { const s = halfway(); return [`number\t${units(s)}`, show(Number(s))]; }));
check('parseInt', N, (() => {
  const radix = pick([0, 0, 10, 16, 2, 4, 8, 32, 2 + int(35)]);
  const set = '0123456789abcdefghijklmnopqrstuvwxyz'.slice(0, radix || 10);
  const s = pick(SPACE) + pick(['', '', '-', '+']) + pick(['', '', '0', '0x', '0X', '000', '0b', '0o']) +
    digits(int(4) ? int(20) : int(200), int(2) ? set : set.toUpperCase()) + pick(['', '', '', ' ', 'z', '~', '.5', 'e3', '1' + '0'.repeat(60)]);
  return [`parseint\t${units(s)}\t${radix}`, show(parseInt(s, radix))];
}));
// Canonical numeric strings: the definition in the specification.
const canonical = (s) => s === '-0' || String(Number(s)) === s;
check('IsSpecialIndex', N, (() => {
  let s = int(3) ? String(randomDouble()) : numeric();
  if (int(8) === 0) s = '-' + s;
  if (int(8) === 0) s = '0' + s;
  // V8 reports "-0..." digit strings by their digits only, so compare the string forms it accepts.
  return [`specialindex\t${units(s)}`, s.length <= 24 && canonical(s) ? '1' : '0'];
}));
const f16 = new Float16Array(1);
check('ToInt32, ToUint32, fround, f16round, ToInteger, ToBigInt64', N, (() => {
  let x = int(20) ? randomDouble() : pick([NaN, Infinity, -Infinity, -0, 0]);
  if (int(3) === 0) x = Number(BigInt.asIntN(70, rand64() * rand64())) / 2 ** int(20);
  if (int(4) === 0) { f16[0] = x; if (Number.isFinite(f16[0])) x = f16[0] + (int(3) - 1) * 2 ** (int(20) - 40); }
  const i = Math.trunc(x);
  const big = Number.isFinite(x) ? BigInt.asUintN(64, BigInt(i)) : 0n;
  return [`convert\t${hex(x)}`, `${x | 0} ${x >>> 0} ${show(Math.fround(x))} ${show(Math.f16round(x))} ${show(Number.isNaN(x) ? 0 : i + 0)} ${big}`];
}));
check('x % y', N, (() => {
  let x = randomDouble(), y = randomDouble();
  if (int(2)) y = x * 2 ** -int(60) * (int(100) + 1);
  if (int(20) === 0) y = pick([0, -0, Infinity, -Infinity, NaN]);
  return [`modulo\t${hex(x)}\t${hex(y)}`, show(x % y)];
}));

// V8's own tables of hard cases (David M. Gay's), if the reference clone is there.
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
const V8 = `${homedir()}/Projects/v8-blood-refs/v8/test/unittests/`;
for (const [file, op] of [['gay-shortest.cc', 'toexponential'], ['gay-precision.cc', 'toprecision'], ['gay-fixed.cc', 'tofixed']]) {
  if (!existsSync(V8 + file)) continue;
  const cases = [];
  for (const m of readFileSync(V8 + file, 'latin1').matchAll(/\{\s*([-+.\deE]+),\s*(?:(\d+),\s*)?"(\d*)",\s*(-?\d+)\s*\}/g)) {
    const x = Number(m[1]), d = m[3];
    if (op === 'toexponential') {
      const e = Number(m[4]) - 1;
      cases.push([`${op}\t${hex(x)}\t`, `${d[0]}${d.length > 1 ? '.' : ''}${d.slice(1)}e${e < 0 ? '-' : '+'}${Math.abs(e)}`]);
    } else {
      // The table holds digits and point; format them through BigInt to stay independent of Node's dtoa.
      const n = Number(m[2]), e = Number(m[4]);
      if (op === 'tofixed') {
        if (n > 100 || x >= 1e21) continue;
        const all = (BigInt(d || 0) * 10n ** BigInt(Math.max(0, e - d.length + n))).toString().padStart(n + 1, '0');
        cases.push([`${op}\t${hex(x)}\t${n}`, n ? `${all.slice(0, -n)}.${all.slice(-n)}` : all]);
      } else if (n >= 1 && n <= 100) {
        const full = d.padEnd(n, '0');
        let s;
        if (e - 1 < -6 || e - 1 >= n) s = `${full[0]}${n > 1 ? '.' : ''}${full.slice(1)}e${e - 1 < 0 ? '-' : '+'}${Math.abs(e - 1)}`;
        else if (e <= 0) s = '0.' + '0'.repeat(-e) + full;
        else s = e < n ? `${full.slice(0, e)}.${full.slice(e)}` : full;
        cases.push([`${op}\t${hex(x)}\t${n}`, s]);
      }
    }
  }
  check(`V8 ${file}`, cases);
}
