// ===, typeof, contexts with changing variables, arguments objects and Object.prototype.toString for values of all kinds
const values = [0, -0, 1, 1.5, NaN, 'a', 'ab'.slice(0, 1), 'long string ' + 1, 'long string ' + 1, '', null, undefined, true, false, 1n, 1n, 2n ** 70n, 2n ** 70n, Symbol.iterator, Symbol('x'),
  {}, [], () => 0, function () {}, class {}, new Proxy({}, {}), new Proxy(() => 0, {}), new Date(0), /x/, new Error('e'), new String('s'), new Number(1), new Boolean(false), new Map(), Math, JSON, globalThis.Atomics, 1e300 * 10, 2 ** 31, 0.1 + 0.2, 0.3];
function same(a, b) { return a === b; }
function differ(a, b) { if (a !== b) return 1; return 0; }
const tests = [v => typeof v === 'object', v => typeof v === 'undefined', v => typeof v === 'boolean', v => typeof v === 'symbol', v => typeof v === 'bigint', v => typeof v === 'number', v => typeof v === 'string', v => typeof v === 'function', v => typeof v, v => typeof v == 'other'];
function strict() { 'use strict'; return arguments; }
function sloppy(a, b) { a = 'changed'; return arguments; }
function rest(a, ...more) { return more; }
function counter(start, step) { let n = start; const add = () => n += step; step = step + 1; return { add, get: () => n, set: v => { n = v; step = v; } }; }
const tag = v => Object.prototype.toString.call(v);
let out = '', last = '';
for (let round = 0; round < 300; round++) {
  let s = '';
  for (const a of values) { let row = 0; for (const b of values) row = (row * 3 + (same(a, b) ? 1 : 0) + differ(a, b)) % 1000003; s += row + ' '; }
  for (const t of tests) for (const v of values) s += t(v).toString()[0];
  for (const v of values) s += tag(v);
  const x = strict(1, 2, 3), y = sloppy(1, 2, 3), z = rest(1, 2, 3), w = rest(1), q = sloppy();
  s += x.length + [...x].join() + y.length + [...y].join() + z.length + z + w.length + Array.isArray(z) + q.length + q[0] + y.callee.name + Object.keys(x);
  const c = counter(round % 3, 2); c.add(); c.add(); s += c.get() - round % 3; c.set(0.5); c.add(); s += c.get(); c.set('t'); c.add(); s += c.get();
  if (s !== last) { out += round + ': ' + s + '\n'; last = s; }
  if (round === 100) values[20][Symbol.toStringTag] = 'Tagged';
  if (round === 150) { const d = { gone: 1 }; delete d.gone; d[Symbol.toStringTag] = 'Dictionary'; values[21] = d; }
  if (round === 200) Object.prototype[Symbol.toStringTag] = 'Everything';
  if (round === 250) delete Object.prototype[Symbol.toStringTag];
}
console.log(out);
