// Loads with keys of all kinds from objects of all kinds, between collections
function get(o, k) { return o[k]; }
const log = [], key = Symbol('key');
class P { constructor(i) { this['a' + i % 9] = i; this.b = 'b' + i; } get c() { return 'c of ' + this.b; } #p = 1; static has(o) { return #p in o; } }
const objects = [], keys = ['a1', 'b', 'c', 'missing', 'length', '1', 'toString', 0, 1, 2, -1, 1.5, key, 'constructor', '__proto__', NaN, null, undefined, '-0', '01', 4294967295, 'x'];
for (let i = 0; i < 40; i++) objects.push(new P(i));
for (let i = 0; i < 8; i++) { const d = { b: i, gone: 1, ['z' + i]: 2 }; delete d.gone; if (i & 1) d[key] = 'symbol' + i; objects.push(d); }
for (let i = 0; i < 4; i++) { const d = { gone: 1, get b() { return 'slow getter ' + i; } }; delete d.gone; objects.push(d); }
for (let i = 0; i < 6; i++) objects.push({ ['n' + i]: 1, x: i + 0.25, 1: 'one' });
objects.push([1, 2, 3], [1.5, , 2.5], ['a', , 'c'], [, , 5], 'string', 'x', 7, true, new Uint8Array([9, 8, 7]), new Float64Array([1.5]), function f(a, b) {}, { 0: 'zero', 1: 'one', length: 5 },
  Object.freeze(['f', 'g']), new Proxy({}, { get: (_, k) => 'proxy ' + String(k) }), new String('wrap'), (function () { return arguments; })(4, 5), Object.create(null), new Map());
const show = v => typeof v === 'function' ? 'function ' + v.name : typeof v === 'object' && v ? 'object' : String(v);
function round() { let s = ''; for (const o of objects) { for (const k of keys) s += show(get(o, k)) + ','; s += '\n'; } return s; }
let last = '', garbage;
for (let i = 0; i < 60; i++) {
  const s = round();
  if (s !== last) { log.push(i, s); last = s; }
  if (i % 7 === 0) for (let j = 0; j < 40000; j++) garbage = { i, j, k: [j] };
  if (i === 30) { P.prototype.missing = 'found'; objects[0].b = { toString: () => 'object' }; objects[1].b = 1.25; }
  if (i === 40) { Object.prototype.x = 'everywhere'; Array.prototype[1] = 'hole'; }
  if (i === 50) { delete Object.prototype.x; delete Array.prototype[1]; }
}
// Maps that die and others that are born with the same names
function make(n) { const all = []; for (let i = 0; i < 300; i++) { const o = {}; for (let j = 0; j < 3 + i % 5; j++) o['f' + (i * 7 + j * n) % 50] = n * i + j; all.push(o); } return all; }
let sum = 0;
for (let n = 1; n < 60; n++) for (const o of make(n)) for (const k in o) sum = (sum * 31 + get(o, k)) | 0;
log.push(sum);
// One name, a few maps
function same(o) { return o[key]; }
const few = [{ [key]: 1 }, { a: 1, [key]: 2 }, { b: 1, [key]: 3 }, { c: 1 }];
for (let i = 0; i < 5000; i++) sum = (sum + (same(few[i % few.length]) || 0)) | 0;
log.push(sum, get(few[1], key));
for (const bad of [null, undefined]) try { get(bad, 'b'); } catch (e) { log.push(e.constructor.name + ': ' + e.message); }
console.log(log.join('\n'));
