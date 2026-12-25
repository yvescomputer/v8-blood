// Loads by name from objects with many shapes, dictionaries, primitives and prototypes
function get(o) { return o.x; }
function len(o) { return o.length; }
function proto(f) { return f.prototype; }
function method(o) { return o.m; }
class A { constructor(i) { this['a' + i % 23] = i; this.x = i; } m() {} }
class B extends A { get y() { return this.x; } }
const log = [];
const objects = [];
for (let i = 0; i < 60; i++) objects.push(new (i % 2 ? A : B)(i));
for (let i = 0; i < 12; i++) { const d = { x: 'd' + i, ['k' + i]: 1 }; delete d['k' + i]; d.z = 1; objects.push(d); }
for (let i = 0; i < 6; i++) objects.push({ ['q' + i]: 1 });               // no x
for (let i = 0; i < 6; i++) objects.push({ ['w' + i]: 1, x: i + 0.5 });    // doubles
for (let i = 0; i < 6; i++) objects.push({ ['v' + i]: 1, get x() { return 'getter' + i; } });
for (let i = 0; i < 6; i++) { const d = { ['u' + i]: 1, get x() { return 'slow getter' + i; } }; delete d['u' + i]; objects.push(d); }
const parent = { x: 'inherited' };
for (let i = 0; i < 6; i++) objects.push(Object.create(parent, { ['p' + i]: { value: 1 } }));
const slowParent = { x: 'from a dictionary', gone: 1 }; delete slowParent.gone;
for (let i = 0; i < 6; i++) objects.push(Object.create(slowParent, { ['p' + i]: { value: 1 } }));
objects.push(5, 1.5, 'text', true, Symbol.iterator, 10n, [], function () {}, new Proxy({}, { get: (_, k) => 'proxy ' + String(k) }));
function round() { let s = ''; for (const o of objects) { const v = get(o), m = method(o); s += String(v) + (typeof m)[0] + ' '; } return s; }
let last = '';
for (let i = 0; i < 400; i++) { const s = round(); if (s !== last) { log.push(i + ': ' + s); last = s; } }
parent.x = 'changed'; slowParent.x = 'changed too';
log.push(round());
Number.prototype.x = 'number'; Object.prototype.x = 'everything';
log.push(round());
parent.x = 3; delete parent.x;
log.push(round());
delete Object.prototype.x; delete Number.prototype.x;
log.push(round());
A.prototype.m = 7;
log.push(round());
for (let i = 0; i < 60; i++) objects[i].x = i % 3 ? i / 4 : { toString: () => 'object' + i };
log.push(round());
const lengths = ['a', 'ab\u1234', [1, 2], { length: 9 }, new String('wrapped'), (a, b) => 0, new Uint8Array(5), { a: 1, length: 'l' }, { b: 1, length: 2 }, { c: 1, length: 3 }, 'abc'.repeat(9)];
let sum = 0;
for (let i = 0; i < 20000; i++) sum += +len(lengths[i % 7]) || 0;
for (let i = 0; i < 20000; i++) sum += +len(lengths[i % lengths.length]) || 0;
log.push(sum);
function F() {} function G() {} const arrow = () => 0; class C {} function* gen() {}
const fs = [F, G, C, arrow, gen, Array, F.bind(null), { prototype: 1 }];
new F();
let seen = '';
for (let i = 0; i < 4000; i++) { const p = proto(fs[i % fs.length]); if (i > 3990) seen += typeof p + (p && p.constructor && p.constructor.name) + ' '; }
F.prototype = { constructor: { name: 'other' } }; G.prototype = 5; new G();
for (let i = 0; i < 16; i++) { const p = proto(fs[i % fs.length]); seen += typeof p + (p && p.constructor && p.constructor.name) + ' '; }
log.push(seen);
for (const bad of [null, undefined]) try { get(bad); } catch (e) { log.push(e.constructor.name + ': ' + e.message); }
console.log(log.join('\n'));
// Methods of primitives of all kinds, objects with dictionaries that get the property themselves, and another realm
function valueOf(x) { return x.valueOf; }
function later(o) { return o.later; }
const mixed = ['s', 'st\u1234', 1, 1.5, true, Symbol.iterator, 3n, {}, [], () => 0];
let which = '';
for (let i = 0; i < 6000; i++) { const f = valueOf(mixed[i % (i < 3000 ? 3 : 10)]); if (i > 5980) which += [String, Number, Boolean, Symbol, BigInt, Object].findIndex(c => c.prototype.valueOf === f); }
const dictionaries = [];
for (let i = 0; i < 4; i++) { const d = { gone: 1, ['e' + i]: 1 }; delete d.gone; dictionaries.push(d); }
for (let i = 0; i < 6000; i++) { which += later(dictionaries[i & 3]) === undefined ? '' : '!'; }
dictionaries[1].later = 'now';
Object.defineProperty(dictionaries[2], 'later', { get() { return 'got'; }, configurable: true });
which += later(dictionaries[0]) + later(dictionaries[1]) + later(dictionaries[2]);
Object.prototype.later = 'everywhere';
which += later(dictionaries[0]) + later(dictionaries[1]) + later(dictionaries[2]);
delete Object.prototype.later;
which += later(dictionaries[0]) + later(dictionaries[1]) + later(dictionaries[3]);
String.prototype.valueOf = 'replaced';
which += valueOf('s') + (valueOf(1) === Number.prototype.valueOf);
console.log(which);
// Private names on proxies, which have a dictionary, or a hash once they were in a collection
class Returns { constructor(x) { return x; } }
class Private extends Returns { #t = 42; static get(o) { return o.#t; } static has(o) { return #t in o; } }
{
  const known = new Map(), kept = [];
  let hits = 0, misses = 0;
  // The first ones all have the name, so that code is made for a dictionary.
  for (let i = 0; i < 2000; i++) {
    const p = new Proxy({}, {});
    if (i & 1) known.set(p, i);
    if (i < 20 || i % 3) new Private(p);
    if (i & 2) known.set(p, i);
    kept.push(p);
    try { hits += Private.get(p); } catch (e) { misses += e instanceof TypeError; }
    if (Private.has(p) !== (i < 20 || i % 3 > 0) || known.get(p) !== (i & 3 ? i : undefined)) console.log('wrong at', i);
  }
  console.log(hits, misses, kept.filter(p => Private.has(p)).length);
}
