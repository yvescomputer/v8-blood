// `in`, also where a parameter was changed before (Babel's _defineProperty) and in functions that are inlined
function _toPropertyKey(t) { return typeof t === 'symbol' ? t : t + ''; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: true, configurable: true, writable: true }) : e[r] = t, e; }
function isIn(k, o) { return k in o; }
function count(o, keys) { let n = 0; for (const k of keys) if (isIn(k, o)) n++; else if (!(k in o)) n += 100; return n; }
const s = Symbol('s'), keys = ['a', 'b', 0, 1, 5, -1, 1.5, s, 'length', 'toString', '0', 'missing', NaN, null, undefined, { toString: () => 'a' }];
class A { constructor() { this.a = 1; } get b() { throw new Error('not called'); } }
const slow = { a: 1, gone: 1 }; delete slow.gone;
const objects = [{}, { a: 1 }, new A, [], [1, , 3], [, 1], slow, Object.create(slow), Object.create(null), () => 0, new Uint8Array(2), new Proxy({}, { has: (t, k) => k === 'missing' }), new String('text'), arguments => 0, { [s]: 1, 5: 5 }];
const log = [];
let last = '';
for (let i = 0; i < 1500; i++) {
  const r = objects.map(o => count(o, keys)).join() + JSON.stringify(_defineProperty(_defineProperty({ a: i & 1 }, 'a', 2), i % 3 ? 'b' : 7, 3));
  if (i > 1490 || i % 500 === 0) log.push(r);
  if (i === 700) Object.prototype.missing = 1;
  if (i === 1000) delete Object.prototype.missing;
}
for (const bad of [1, 'text', null, undefined, s, 1n]) { let n = 0; for (let i = 0; i < 300; i++) try { isIn('a', bad); } catch (e) { n++; if (i === 299) log.push(e.constructor.name + ': ' + e.message + n); } }
const thrower = { [Symbol.toPrimitive]() { throw new Error('from the key'); } };
for (let i = 0; i < 300; i++) try { count({}, [thrower]); } catch (e) { if (i === 299) log.push(e.message); }
console.log(log.join('\n'));
