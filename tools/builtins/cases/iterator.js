// One program per line; its value is compared with Node.
Reflect.ownKeys(Iterator) //= ["length", "name", "prototype", "from", "concat", "zip", "zipKeyed"]
Reflect.ownKeys(Iterator.prototype) //= ["constructor", "reduce", "toArray", "forEach", "some", "every", "find", "map", "filter", "take", "drop", "flatMap", "join", "includes", Symbol(Symbol.iterator), Symbol(Symbol.toStringTag), Symbol(Symbol.dispose)]
Iterator()
new Iterator()
[Iterator.length, Iterator.name, Iterator.from.length, Iterator.prototype.map.name, Iterator.prototype.map.length, Iterator.prototype.take.length, Iterator.prototype.toArray.length]
let d = Object.getOwnPropertyDescriptor(Iterator.prototype, Symbol.toStringTag); [typeof d.get, typeof d.set, d.enumerable, d.configurable, Iterator.prototype[Symbol.toStringTag]]
Iterator.prototype[Symbol.toStringTag] = "x"
let o = Object.create(Iterator.prototype); o[Symbol.toStringTag] = "x"; Reflect.ownKeys(o)
let d = Object.getOwnPropertyDescriptor(Iterator.prototype, "constructor"); [typeof d.get, typeof d.set, d.get.call() === Iterator]
[1, 2, 3].values().map((x) => x * 2).toArray()
[1, 2, 3].values().map((x, i) => i).toArray()
[1, 2, 3].values().map(5)
[1, 2, 3, 4].values().filter((x) => x % 2).toArray()
[1, 2, 3, 4].values().take(2).toArray()
[1, 2, 3, 4].values().take(-1)
[1, 2, 3, 4].values().take(NaN)
[1, 2, 3, 4].values().take("a")
[1, 2, 3, 4].values().take(Infinity).toArray()
[1, 2, 3, 4].values().drop(2).toArray()
[1, 2, 3, 4].values().drop(-1)
[1, 2, 3, 4].values().drop()
[1, 2].values().flatMap((x) => [x, x]).toArray()
[1, 2].values().flatMap((x) => "ab").toArray()
[1, 2].values().flatMap((x) => new String("ab")).toArray()
[1, 2].values().flatMap((x) => 5).toArray()
[1, 2, 3].values().reduce((a, b) => a + b)
[1, 2, 3].values().reduce((a, b) => a + b, 10)
[].values().reduce((a, b) => a)
[1].values().reduce(5)
let l = []; [1, 2].values().forEach((x, i) => l.push(x, i)); l
[1].values().forEach(5)
[1, 2].values().some((x) => x == 2)
[1, 2].values().every((x) => x == 2)
[1, 2].values().find((x) => x == 2)
[1, 2].values().find((x) => x == 5)
Iterator.prototype.map.call(5, () => 1)
Iterator.prototype.map.call({}, 5)
Iterator.prototype.toArray.call({ next() { return { done: true } } })
Iterator.prototype.toArray.call({ next() { return 5 } })
Iterator.prototype.toArray.call({})
Iterator.from([1, 2]).toArray()
Iterator.from("ab").toArray()
Iterator.from(5)
Iterator.from({})
Iterator.from(null)
let i = Iterator.from({ next() { return { value: 1, done: false } } }); [i.next(), i.return(), i instanceof Iterator]
let i = Iterator.from({ next() { return { value: 1, done: false } }, return() { return { value: 5 } } }); i.return()
Reflect.ownKeys(Object.getPrototypeOf(Iterator.from({ next() {} })))
let i = [1, 2].values().map((x) => x); [i[Symbol.toStringTag], i.next(), i.return(), i.next()]
Reflect.ownKeys(Object.getPrototypeOf([].values().map((x) => x)))
Object.getPrototypeOf([].values().map((x) => x)).next.call({})
Object.getPrototypeOf([].values().map((x) => x)).return.call({})
let l = []; let it = { __proto__: Iterator.prototype, next() { l.push("next"); return { value: 1, done: false } }, return() { l.push("return"); return {} } }; let t = it.take(1); t.next(); t.next(); l
let l = []; let it = { __proto__: Iterator.prototype, next() { l.push("next"); return { value: 1, done: false } }, return() { l.push("return"); return {} } }; it.some(() => true); it.find(() => true); it.every(() => false); l
let l = []; let it = { __proto__: Iterator.prototype, next() { return { value: 1, done: false } }, return() { l.push("return"); return {} } }; try { it.map(() => { throw 5 }).next() } catch (e) { l.push(e) } l
let l = []; let it = { __proto__: Iterator.prototype, next() { return { value: 1, done: false } }, return() { l.push("return"); return {} } }; try { it.map(5) } catch (e) { l.push(e.message) } l
let l = []; let it = { __proto__: Iterator.prototype, get next() { l.push("get next"); return () => ({ done: true }) } }; let m = it.map((x) => x); m.next(); m.next(); l
let g = [1, 2].values(); let m = g.map(() => m.next()); m.next()
[...[1, 2, 3].values().drop(1).map((x) => x + 1).filter((x) => x > 3)]
Iterator.concat([1], [2, 3]).toArray()
Iterator.concat().toArray()
Iterator.concat(5)
Iterator.concat("ab")
let i = [1, 2].values().map((x) => x); i[Symbol.dispose](); i.next()
[1, 2].values()[Symbol.dispose]()
let P = [].values().__proto__, log = []; P.return = function (v) { log.push(this.next().value); return {} }; for (let C of [Set, Map, WeakSet, WeakMap]) { try { new C([1, 2, 3]); log.push(C.name) } catch (e) { log.push(e.message) } } delete P.return; log
let a = [1]; class S2 extends WeakSet { add() { throw 5 } } let n = 0; a[Symbol.iterator] = () => ({ next: () => ({ value: 1 }), return() { n++; return 1 } }); try { new S2(a) } catch (e) { n += e } n
