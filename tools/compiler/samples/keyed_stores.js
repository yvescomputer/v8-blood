// Stores with names as keys: new properties, fields that change their kind, setters and read-only properties that turn up later; hasOwnProperty and apply
function set(o, k, v) { o[k] = v; }
function setStrict(o, k, v) { 'use strict'; o[k] = v; }
const has = Object.prototype.hasOwnProperty, log = [];
const names = ['a', 'b', 'c', 'd', 'e', 'length', 'x1', 'x' + 2, 'toString', '7', Symbol('s'), 'constructor'];
class P { set d(v) { this.hidden = v; } }
const makers = [() => ({}), () => ({ a: 1 }), () => [], () => new P, () => Object.create(null), () => Object.create({ b: 5 }), () => function () {}, () => { const d = { z: 1 }; delete d.z; return d; }, () => Object.freeze({ a: 1 }), () => new Proxy({}, {}), () => Object.preventExtensions({ b: 2 }), () => new Map(), () => new Uint8Array(2), () => new String('text')];
function round(n) {
  let s = '';
  for (const make of makers) for (const f of [set, setStrict]) {
    const o = make();
    for (let i = 0; i < names.length; i++) {
      try { f(o, names[(i + n) % names.length], [n, 'v' + i, i + 0.5, o, null][(i + n) % 5]); } catch (e) { s += e.constructor.name[0]; }
      s += has.call(o, names[i]) ? 1 : 0;
    }
    s += Reflect.ownKeys(o).map(k => { const d = Object.getOwnPropertyDescriptor(o, k); return String(k) + (d.value === o ? 'self' : String(d.value).slice(0, 9)) + +d.writable + +d.enumerable; }) + ';';
  }
  return s;
}
let sum = 0;
const hash = s => { for (let i = 0; i < s.length; i++) sum = (sum * 31 + s.charCodeAt(i)) | 0; return sum; };
for (let n = 0; n < 200; n++) {
  hash(round(n));
  if (n % 20 === 0) log.push(n, sum);
  if (n === 60) Object.defineProperty(Object.prototype, 'c', { set(v) { sum++; }, configurable: true });
  if (n === 90) { delete Object.prototype.c; Object.defineProperty(Object.prototype, 'e', { value: 1, writable: false, configurable: true }); }
  if (n === 120) delete Object.prototype.e;
  if (n === 150) Object.defineProperty(P.prototype, 'a', { set(v) { this.other = v; }, configurable: true });
}
log.push(round(0));
// Counting by names that come up again and again
const words = 'the quick brown fox jumps over the lazy dog and the other quick dog'.split(' ');
for (let i = 0; i < 2000; i++) { const count = {}; for (const w of words) has.call(count, w) ? set(count, w, count[w] + 1) : set(count, w, 1); if (i === 1999) log.push(JSON.stringify(count)); }
function join() { return Array.prototype.join.call(arguments, '-'); }
function pass() { return join.apply(null, arguments); }
function passChanged(a) { a = 'new'; delete arguments[1]; return join.apply(null, arguments); }
function passShort() { arguments.length = 1; return join.apply(null, arguments); }
function passMore() { arguments[3] = 'more'; arguments.length = 4; return join.apply(null, arguments); }
for (let i = 0; i < 3000; i++) { const r = [pass(1, 2, 3), pass(), passChanged(1, 2, 3), passShort(1, 2, 3), passMore(1, 2)].join(); if (i % 1000 === 999) log.push(r); }
console.log(log.join('\n'));
