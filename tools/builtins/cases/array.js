// One program per line; its value is compared with Node.
Reflect.ownKeys(Array)
Reflect.ownKeys(Array.prototype)
Reflect.ownKeys(Array.prototype).map((k) => typeof Array.prototype[k] === "function" ? Array.prototype[k].name + Array.prototype[k].length : k)
Reflect.ownKeys(Array).map((k) => typeof Array[k] === "function" ? Array[k].name + Array[k].length : k)
[Array.name, Array.length, Array(3).length, new Array(3).length, Array(1, 2), new Array("3"), Array("a")]
new Array(-1)
new Array(1.5)
new Array(4294967296)
new Array(4294967295).length
Array.prototype[Symbol.unscopables]
Object.getPrototypeOf(Array.prototype[Symbol.unscopables])
Array.prototype[Symbol.iterator] === Array.prototype.values
Array[Symbol.species] === Array
Object.getOwnPropertyDescriptor(Array, Symbol.species).get.name
[Array.isArray([]), Array.isArray({ length: 0 }), Array.isArray(), Array.isArray(Array.prototype)]
Array.of(1, "a", undefined)
Array.of.call(function(n) { this.n = n }, 5, 6)
Array.from("a\ud83d\ude00b")
Array.from([1, 2, 3], (x, i) => x * i)
Array.from([1], function() { return this.k }, { k: 7 })
Array.from({ length: 3, 0: "x", 2: "z" })
Array.from({ length: 2 }, (v, i) => i * 2)
Array.from(null)
Array.from(undefined)
Array.from([], 5)
Array.from([], {})
Array.from({ [Symbol.iterator]: 5 })
Array.from(new Map([[1, 2]]))
Array.from(new Set([3, 4, 3]))
Array.from.call(Object, [1, 2])
Array.from.call(Object, { length: 2, 0: 5 })
Array.from(5)
let l = []; try { Array.from({ [Symbol.iterator]() { return { next() { return { value: 1 } }, return() { l.push("closed") } } } }, () => { throw new Error("x") }) } catch (e) { l.push(e.message) } l
[1, 2, 3].at(-1)
[1, 2, 3].at(5)
[1].concat(2, [3, [4]], "x")
[1, , 3].concat([, 5])
[1].concat({ length: 2, 0: "a", 1: "b", [Symbol.isConcatSpreadable]: true })
let a = [1, 2]; a[Symbol.isConcatSpreadable] = false; [0].concat(a).length
Array.prototype.concat.call(5, 6).length
Array.prototype.concat.call(null)
[1, 2.5].concat(["a"])
[1, 2, 3, 4, 5].copyWithin(0, 3)
[1, 2, 3, 4, 5].copyWithin(1, 0, 3)
[1, 2, , 4, 5].copyWithin(0, 2)
[1, 2, 3, 4, 5].copyWithin(-2, -4, -3)
let e = [5, 6].entries(); [e.next(), e.next(), e.next(), e.next()]
[...[5, , 6].keys()]
[...[5, , 6].entries()]
[...[5, , 6].values()]
Array.prototype.keys.call(undefined)
[1, 2, 3].every((x) => x > 0) && ![1, 2, 3].every((x) => x > 1)
[1, 2, 3].every(5)
[1, 2, 3].every()
[].every(function() { return false })
[1, , 3].every((x) => x !== undefined)
new Array(3).fill(7)
[1, 2, 3].fill(0, 1, 2)
[1, 2, 3].fill(0, -1)
Array.prototype.fill.call({ length: 2 }, 5)
Object.freeze([1]).fill(5)
[1, 2, 3, 4].filter((x) => x % 2)
[1, , 3].filter(() => true)
[3, 4].filter(function(x, i, a) { return a[1 - i] == 3 && this.q == 1 }, { q: 1 })
[1, 2, 3].filter({})
[5, 6, 7].find((x) => x > 5)
[5, 6, 7].findIndex((x) => x > 5)
[5, 6, 7].findLast((x) => x > 5)
[5, 6, 7].findLastIndex((x) => x > 9)
[, 1].find((x) => x === undefined)
let l = []; [, 1].findIndex((x, i) => { l.push(x, i) }); l
[1].find(null)
[1, [2, [3, [4]]]].flat()
[1, [2, [3, [4]]]].flat(Infinity)
[1, [2, , 3], , 4].flat()
[[1]].flat(0)
[1, 2].flatMap((x) => [x, [x * 2]])
[1, 2].flatMap(5)
Array.prototype.flat.call(null)
let l = []; [1, , 3].forEach((x, i, a) => l.push(x, i, a.length)); l
[1].forEach("a")
let a = [1, 2, 3]; let l = []; a.forEach((x) => { l.push(x); if (x == 1) a.pop() }); l
let a = [1, 2, 3]; let l = []; a.forEach((x) => { l.push(x); a.push(9) }); l
[[1, NaN, 3].includes(NaN), [1, , 3].includes(undefined), [1, 2].includes(2, 5), [0].includes(-0), ["a"].includes("a"), [1n].includes(1n), [1, 2, 3].includes(1, -2)]
[[1, NaN, 3].indexOf(NaN), [1, , 3].indexOf(undefined), [1, 2].indexOf(2, -1), [0].indexOf(-0), ["a"].indexOf("a"), [1n].indexOf(1n), [1.5, 2].indexOf(2)]
[[1, 2, 1].lastIndexOf(1), [1, 2, 1].lastIndexOf(1, 1), [1, 2, 1].lastIndexOf(1, -4), [].lastIndexOf(1), [1, 2, 1].lastIndexOf(1, undefined)]
[1, null, undefined, [2, [3]], "x", , true].join()
[1, 2].join("--") + [1].join("x") + [].join("x") + [1, 2].join(undefined) + [1, 2].join(null)
[Symbol()].join()
let a = [1]; a[1] = a; a[2] = 3; a.join()
Array.prototype.join.call({ length: 3, 0: "a", 2: "c" }, "+")
Array.prototype.join.call({ length: 2, get 0() { throw new Error("boom") } })
[1, 2.5, -0, NaN, 1e21].join("|")
[1, , 3].map((x) => x * 2)
[1, 2, 3].map(String)
[1, 2, 3].map(5)
[1, 2, 3].map(function() { return this.z }, { z: 1 })
let a = [1, 2, 3]; a.constructor = { [Symbol.species]: function(n) { this.n = n } }; let r = a.map((x) => x); [r.n, r[2], Array.isArray(r)]
let a = [1]; a.constructor = 5; a.map((x) => x)
let a = [1]; a.constructor = { [Symbol.species]: 5 }; a.map((x) => x)
let a = [1, 2]; a.constructor = { [Symbol.species]: null }; a.map((x) => x)
let a = [1, 2]; a.constructor = undefined; a.slice()
let a = [1, 2, 3]; [a.pop(), a, [].pop()]
let a = [1]; [a.push(2, 3), a, a.push()]
let o = { length: 1 }; Array.prototype.push.call(o, 5); o
Array.prototype.push.call({ length: 9007199254740991 }, 1)
let o = { length: 3, 2: 1 }; [Array.prototype.pop.call(o), o]
Array.prototype.push.call("abc", 1)
Object.freeze([1]).push(2)
Object.freeze([1]).pop()
Object.freeze([]).shift()
[1, 2, 3].reduce((a, b) => a + b)
[1, 2, 3].reduce((a, b) => a + b, "")
[].reduce((a, b) => a)
[].reduce(5)
[].reduceRight((a, b) => a)
[1, , 3].reduceRight((a, b, i) => a + "," + b + i, "")
[, , 5].reduce((a, b) => 1)
[1, 2, 3].reverse()
[1, , 3, 4].reverse()
Array.prototype.reverse.call({ length: 3, 0: "a", 1: "b" })
[1.5, 2, "a", {}].reverse().length
let a = [1, 2, 3]; [a.shift(), a, [].shift()]
let a = [, 2]; [a.shift(), a]
let o = { length: 2, 0: "a", 1: "b" }; [Array.prototype.shift.call(o), o]
[1, 2, 3, 4].slice(1, -1)
[1, , 3].slice()
[1, 2, 3].slice(5)
(function() { return Array.prototype.slice.call(arguments, 1) })(1, 2, 3)
Array.prototype.slice.call({ length: 2, 1: "b" })
Array.prototype.slice.call("abc", 1)
[1, 2, 3].some((x) => x == 2)
[1, 2, 3].some(undefined)
[3, 1, 2].sort()
[10, 9, 1, "b", "a", undefined, , null].sort()
[3, 1, 2].sort((a, b) => b - a)
[3, 1, 2].sort(5)
[3, 1, 2].sort(null)
[5, 1, , 3].sort()
[1, 10, 2, 21].sort()
[3.5, -1, 2e10, 0].sort()
[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((x) => ({ k: x % 3, x: x })).sort((a, b) => a.k - b.k).map((o) => o.x)
let a = []; for (let i = 0; i < 200; i++) a.push((i * 7919) % 211); a.sort((x, y) => x - y); let ok = true; for (let i = 1; i < 200; i++) if (a[i - 1] > a[i]) ok = false; [ok, a[0], a[199]]
let a = []; for (let i = 0; i < 100; i++) a.push(i < 50 ? i : 100 - i); a.sort((x, y) => x - y).join()
[3, 1, 2].sort(() => { throw new Error("cmp") })
Array.prototype.sort.call({ length: 3, 0: "c", 1: "a" })
Object.freeze([2, 1]).sort()
[1, 2, 3, 4].splice(1, 2)
let a = [1, 2, 3, 4]; a.splice(1, 2, "a", "b", "c"); a
let a = [1, 2, 3, 4]; a.splice(-1); a
let a = [1, 2, 3, 4]; [a.splice(), a]
let a = [1, 2, 3, 4]; [a.splice(1, undefined), a]
let a = [1, , 3, 4]; [a.splice(0, 2), a]
let o = { length: 3, 0: 1, 1: 2, 2: 3 }; [Array.prototype.splice.call(o, 0, 1), o]
[1, [2, 3]].toString()
Array.prototype.toString.call({ join: () => "j" })
Array.prototype.toString.call({ join: 5 })
Array.prototype.toString.call(null)
[1.5, null, [2]].toLocaleString()
[{ toLocaleString() { return "L" } }, undefined].toLocaleString()
let a = [1]; [a.unshift(5, 6), a, a.unshift()]
let a = [, 2]; a.unshift(0); a
let o = { length: 1, 0: "x" }; [Array.prototype.unshift.call(o, "y"), o]
[1, 2, 3].toReversed()
[1, , 3].toReversed()
[3, 1, 2].toSorted()
[3, 1, 2].toSorted((a, b) => b - a)
[3, 1].toSorted(5)
[1, 2, 3, 4].toSpliced(1, 2, "x")
[1, , 3].toSpliced(0, 0)
[1, 2, 3].with(1, 9)
[1, 2, 3].with(-1, 9)
[1, 2, 3].with(3, 9)
[1, 2, 3].with(-4, 9)
Array.prototype.with.call({ length: 2, 0: 1 }, 1, 5)
Array.prototype.toReversed.call({ length: 4294967296 })
Object.getPrototypeOf([][Symbol.iterator]())[Symbol.toStringTag]
Reflect.ownKeys(Object.getPrototypeOf([][Symbol.iterator]()))
Object.getPrototypeOf([][Symbol.iterator]()).next.call({})
let a = [1]; let i = a.values(); i.next(); let d = i.next(); a.push(2); [d, i.next()]
let a = [1, 2, 3]; a.length = 1; a[2] = 5; a
let a = [1, 2, 3]; a.length = "2"; a
let a = []; a.length = -1
let a = [1.5, 2.5]; a[1] = "x"; a.push({}); a.length
let a = []; a[5000000] = 1; [a.length, Object.keys(a), a.indexOf(1), a.pop(), a.length]
let a = [1, 2, 3]; delete a[1]; [a, 1 in a, a.length]
let a = [0, 1]; a.x = 5; a["2"] = 2; [Object.keys(a), a.length]
Array.prototype.length + Array.prototype.concat.length
[1, 2, 3].lastIndexOf(3, -5)
[,].length + [, ,].length
let g = function* () { yield 3; yield 1 }; [Array.from(g()), [...g()].sort()]
class M extends Array { }; let m = M.from([1, 2]); [m instanceof M, m.map((x) => x) instanceof M, m.length, m.concat([3]).constructor.name]
let [a, , b = 5, ...c] = [1, 2, undefined, 4, 5]; [a, b, c]
Array.fromAsync([1, Promise.resolve(2)]).then((v) => { r.push(...v) }); var r = []; r
class NoLength extends Array { constructor() { super(); Object.defineProperty(this, "length", {writable: false}) } } let a = new NoLength; a.constructor = NoLength; let src = [1, 2]; src.constructor = {[Symbol.species]: NoLength}; ["map", "filter", "slice", "splice", "concat", "flat", "flatMap"].map(m => { try { src[m](m == "splice" || m == "slice" ? 0 : x => [x]); return m } catch (e) { return m + " " + e } })
Array.from({ length: 40 }, (_, i) => ({ i, toString: () => "ab"[i % 2] })).sort().map((o) => o.i)
[3, "3", 1, "1", 2, "1", 1].sort()
[3, "3", 1, "1", 2, "1", 1].toSorted()
