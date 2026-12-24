// One program per line; its value is compared with Node.
[Map, Set, WeakMap, WeakSet].map(C => [C.name, C.length, Reflect.ownKeys(C), Reflect.ownKeys(C.prototype)])
[Map, Set, WeakMap, WeakSet].map(C => Object.getOwnPropertyNames(C.prototype).filter(n => n !== "size" && n !== "constructor").map(n => C.prototype[n].length))
Map()
Set()
WeakMap()
WeakSet()
new Map(1)
new Map([1])
new Map([[1, 2], 3])
new Set(1)
new Set({})
new WeakMap([[1, 2]])
new WeakSet([1])
new WeakMap(5)
[...new Map([[1, 2], ["a", "b"], [1, 3]])]
[...new Set([1, 2, 2, NaN, NaN, 0, -0, "1", null, undefined])]
let m = new Map(); [m.set(1, 2) === m, m.get(1), m.get(2), m.has(1), m.has(2), m.size, m.delete(1), m.delete(1), m.size]
let m = new Map([[NaN, 1], [-0, 2]]); [m.get(NaN), m.get(0), Object.is([...m.keys()][1], 0)]
let s = new Set(); [s.add(1) === s, s.has(1), s.size, s.delete(1), s.delete(1), s.clear(), s.size]
let m = new Map([[1, 2], [3, 4]]); let log = []; m.forEach(function (v, k, x) { log.push(v, k, x === m, this.a) }, { a: 1 }); log
let s = new Set([1, 2]); let log = []; s.forEach(function (v, k, x) { log.push(v, k, x === s, this.a) }, { a: 1 }); log
let m = new Map([[1, 1], [2, 2], [3, 3]]); let log = []; m.forEach((v, k) => { log.push(k); if (k === 1) { m.delete(2); m.set(4, 4) } if (k === 4) { m.delete(1); m.set(1, 5) } }); log
let s = new Set([1, 2, 3]); let it = s.values(); let log = [it.next().value]; s.clear(); s.add(9); log.push(it.next(), it.next()); s.add(10); log.push(it.next()); log
let m = new Map(); for (let i = 0; i < 100; i++) m.set(i, i * 2); let it = m.entries(); for (let i = 0; i < 50; i++) it.next(); for (let i = 0; i < 90; i++) m.delete(i); [[...it], m.size]
new Map().forEach(1)
new Set().forEach()
Map.prototype.get.call({}, 1)
Map.prototype.set.call(new Set(), 1)
Map.prototype.has.call(new WeakMap(), 1)
Map.prototype.delete.call(1, 1)
Map.prototype.clear.call({})
Map.prototype.forEach.call({})
Map.prototype.entries.call({})
Map.prototype.keys.call({})
Map.prototype.values.call(new Set())
Set.prototype.add.call({}, 1)
Set.prototype.has.call({}, 1)
Set.prototype.delete.call(new Map(), 1)
Set.prototype.clear.call({})
Set.prototype.entries.call({})
Set.prototype.values.call({})
Object.getOwnPropertyDescriptor(Map.prototype, "size").get.call(new Set())
Object.getOwnPropertyDescriptor(Set.prototype, "size").get.call(new Map())
Object.getPrototypeOf(new Map().entries()).next.call({})
Object.getPrototypeOf(new Set().entries()).next.call({})
[Map.prototype.entries === Map.prototype[Symbol.iterator], Set.prototype.keys === Set.prototype.values, Set.prototype.values === Set.prototype[Symbol.iterator], Map[Symbol.species] === Map]
[new Map(), new Set(), new WeakMap(), new WeakSet(), new Map().keys(), new Set().keys()].map(x => Object.prototype.toString.call(x))
let w = new WeakMap(); let k = {}; [w.set(k, 1) === w, w.get(k), w.has(k), w.get({}), w.has(1), w.get(1), w.delete(1), w.delete(k), w.delete(k), w.has(k)]
new WeakMap().set(1, 1)
new WeakMap().set(Symbol.for("a"), 1)
let s = Symbol("q"); let w = new WeakMap([[s, 5]]); [w.get(s), w.has(s), w.delete(s)]
new WeakSet().add("a")
let w = new WeakSet(); let k = {}; [w.add(k) === w, w.has(k), w.has({}), w.has(1), w.delete(k), w.has(k)]
WeakMap.prototype.set.call(new Map(), {}, 1)
WeakSet.prototype.add.call({}, {})
WeakSet.prototype.has.call({}, {})
let log = []; let add = Map.prototype.set; Map.prototype.set = function (k, v) { log.push(k); return add.call(this, k, v) }; new Map([[1, 2], [3, 4]]); Map.prototype.set = add; log
let add = Set.prototype.add; Set.prototype.add = 1; let r; try { new Set([1]) } catch (e) { r = e.message } Set.prototype.add = add; r
let log = []; let it = { [Symbol.iterator]() { return { next() { return { done: false, value: 1 } }, return() { log.push("return"); return {} } } } }; try { new Map(it) } catch (e) { log.push(e.message) } log
let m = Map.groupBy([1, 2, 3, 4], x => x % 2 ? "odd" : "even"); [...m]
Map.groupBy(1, x => x)
Map.groupBy([], 1)
[...Map.groupBy([0, -0, NaN, NaN], x => x)]
[[...new Set([1, 2, 3]).union(new Set([3, 4]))], [...new Set([1, 2, 3]).intersection(new Set([3, 2]))], [...new Set([1, 2, 3]).difference(new Set([3, 4]))], [...new Set([1, 2, 3]).symmetricDifference(new Set([3, 4]))]]
[new Set([1, 2]).isSubsetOf(new Set([1, 2, 3])), new Set([1, 2]).isSupersetOf(new Set([1])), new Set([1, 2]).isDisjointFrom(new Set([3])), new Set([1, 5]).isSubsetOf(new Map([[1, 1]]))]
new Set([1]).union([1])
new Set([1]).union(1)
new Set([1]).union({ size: NaN })
new Set([1]).union({ size: -1, has() {}, keys() {} })
new Set([1]).union({ size: 1, has: 1 })
new Set([1]).union({ size: 1, has() {}, keys: 1 })
new Set([1]).union({ size: 1, has() {}, keys() { return 1 } })
Set.prototype.union.call([], new Set())
Set.prototype.isSubsetOf.call({}, new Set())
let log = []; let o = { get size() { log.push("size"); return 2 }, get has() { log.push("has"); return x => { log.push("h" + x); return x > 1 } }, get keys() { log.push("keys"); return () => [1, 2, 3][Symbol.iterator]() } }; log.push([...new Set([1, 2]).intersection(o)], [...new Set([1, 2, 4]).intersection(o)], [...new Set([1, 2, 4]).difference(o)], new Set([1]).isSubsetOf(o), new Set([1, 2, 3, 4]).isSupersetOf(o), new Set([5, 6, 7]).isDisjointFrom(o)); log
let s = new Set([1, 2, 3]); [...s.difference({ size: 10, has(x) { s.delete(2); return x === 1 }, keys() {} })]
let s = new Set([1, 2, 3]); [...s.intersection({ size: 10, has(x) { s.add(4); return true }, keys() {} })]
let m = new Map([[1, 2]]); [Map.prototype.getOrInsert ? m.getOrInsert(1, 5) : 2, m.size] //=> [2, 1]
let m = new Map([[1, 2]]); [m.getOrInsert(3, 4), m.getOrInsertComputed(5, k => k * 2), m.getOrInsertComputed(5, k => 9), m.size] //=> [4, 10, 10, 3]
let s = new Set(); for (let i = 0; i < 1000; i++) s.add("k" + i); let n = 0; for (let i = 0; i < 1000; i += 3) n += s.delete("k" + i) ? 1 : 0; [n, s.size, s.has("k1"), s.has("k3"), [...s][0]]
