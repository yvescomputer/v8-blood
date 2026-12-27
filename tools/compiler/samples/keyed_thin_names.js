// Keys that are made at run time: such a string can become thin when it is first used as a key, and is then another object than the name in the feedback.
const made = s => s.slice(0, 1) + s.slice(1), log = [];
const key = made('propertyMadeAtRunTime'), twin = made('propertyMadeAtRunTime'), other = made('anotherMadeAtRunTime'), wide = made('ключСделанПозже'), symbol = Symbol('s');
function load(o, k) { return o[k]; }
function store(o, k, v) { o[k] = v; }
function storeStrict(o, k, v) { 'use strict'; o[k] = v; }
function define(k, v) { return { a: 1, [k]: v }; }
class Field { static make(k, v) { return new (class { [k] = v; })(); } }
class Setter { set propertyMadeAtRunTime(v) { this.seen = v; } get propertyMadeAtRunTime() { return 'got ' + this.seen; } }
const makers = [() => ({}), () => ({ z: 1 }), () => ({ [key]: 0 }), () => Object.create(null), () => [], () => new Setter, () => { const d = { z: 1, y: 2 }; delete d.z; return d; }, () => Object.freeze({ z: 1 }), () => Object.freeze({ [key]: 'frozen' })];
function round(put, k, v) {
  let s = '';
  for (const make of makers) { const o = make(); try { put(o, k, v); } catch (e) { s += e.constructor.name; } s += String(load(o, k)) + Reflect.ownKeys(o).map(String) + ';'; }
  return s;
}
// One name for a long time, by two strings, then others
for (const [k, n] of [[key, 3000], [twin, 3000], ['propertyMadeAtRunTime', 300], [wide, 300], [key, 300], [other, 300], [symbol, 300], [0, 300], [key, 300]]) {
  const seen = new Set;
  for (let i = 0; i < n; i++) seen.add(round(store, k, i % 3)).add(round(storeStrict, k, i % 3)).add(JSON.stringify(define(k, i % 3))).add(JSON.stringify(Field.make(k, i % 3)));
  log.push(String(k), [...seen].join('\n'));
}
// One place for each kind of key that comes after a name
for (const bad of [other, 7, 1.5, symbol, null, undefined, true, {}, 'propertyMadeAtRunTim']) {
  const get = new Function('o', 'k', 'return o[k]'), set = new Function('o', 'k', 'v', 'o[k] = v'), o = { [key]: 'name', 7: 'index', [symbol]: 'symbol' };
  for (let i = 0; i < 3000; i++) { get(o, key); set(o, key, i); }
  const before = get(o, bad); set(o, bad, 'new');
  log.push([String(before), get(o, bad), get(o, key), get(o, twin)].map(String).join());
}
console.log(log.join('\n'));
