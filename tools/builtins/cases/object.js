// One program per line; its value is compared with Node.
Reflect.ownKeys(Object)
Reflect.ownKeys(Object.prototype)
Reflect.ownKeys(Object).map((k) => typeof Object[k] === "function" ? Object[k].name + Object[k].length : k)
Reflect.ownKeys(Object.prototype).map((k) => typeof Object.prototype[k] === "function" ? Object.prototype[k].name + Object.prototype[k].length : k)
[typeof Object(1), typeof Object("a"), typeof Object(null), typeof new Object(undefined), Object(1) == 1]
let o = {}; [Object(o) === o, new Object(o) === o]
Object.assign({ a: 1 }, { b: 2 }, null, undefined, "xy", 5, { a: 3 })
Object.assign(null)
Object.assign(undefined, {})
Object.assign(1, { a: 1 }).a
Object.assign(Object.freeze({ a: 1 }), { a: 2 })
Object.assign("abc", { 0: "x" })
let l = []; Object.assign({ set a(v) { l.push("set", v) } }, { get a() { l.push("get"); return 5 } }); l
let s = Symbol("s"); Object.assign({}, { [s]: 1, x: 2 })
Object.create(null)
Object.getPrototypeOf(Object.create(null))
Object.create()
Object.create(1)
Object.create({ a: 1 }, { b: { value: 2, enumerable: true }, c: { value: 3 } })
Object.create({}, null)
Object.create({}, { a: 1 })
Object.create({}, { a: { get: 1 } })
Object.create({}, { a: { get: function() {}, writable: true } })
Object.defineProperty(1, "a", {})
Object.defineProperty({}, "a", 1)
Object.defineProperty({}, "a", { value: 1 }).a
Object.getOwnPropertyDescriptor(Object.defineProperty({}, "a", { value: 1 }), "a")
Object.getOwnPropertyDescriptor(Object.defineProperty({ a: 0 }, "a", { value: 1 }), "a")
Object.defineProperty(Object.defineProperty({}, "a", { value: 1 }), "a", { value: 2 })
Object.defineProperty(Object.defineProperty({}, "a", { value: 1 }), "a", { value: 1 }).a
Object.defineProperty(Object.defineProperty({}, "a", { value: NaN }), "a", { value: NaN }).a
Object.defineProperty(Object.defineProperty({}, "a", { value: 0 }), "a", { value: -0 }).a
Object.defineProperty(Object.preventExtensions({}), "a", { value: 1 })
Object.defineProperties({}, { a: { value: 1, enumerable: true }, b: { get: function() { return 2 }, enumerable: true } })
Object.defineProperties({}, 5)
Object.defineProperties({}, "a")
Object.defineProperties(1, {})
Object.defineProperties({}, undefined)
Object.defineProperty([1, 2, 3], "length", { value: 1 })
Object.defineProperty([1, 2, 3], "length", { value: 1.5 })
let a = Object.defineProperty([1, 2, 3], "length", { writable: false }); a.push(1)
"use strict"; let a = Object.defineProperty([1, 2, 3], 1, { configurable: false }); a.length = 0
let a = [1, 2, 3]; Object.defineProperty(a, 1, { get: function() { return 9 } }); [a, Object.getOwnPropertyDescriptor(a, 1).set]
Object.entries({ b: 1, a: 2, 1: 3 })
Object.entries("ab")
Object.entries([5, , 6])
Object.entries(null)
Object.entries(1)
let o = { get a() { delete this.b; return 1 }, b: 2 }; Object.entries(o)
let o = { get a() { delete this.b; return 1 }, b: 2, c: 3 }; Object.values(o)
let o = { a: 1, b: 2 }; Object.defineProperty(o, "b", { enumerable: false }); [Object.keys(o), Object.values(o), Object.entries(o), Object.getOwnPropertyNames(o)]
Object.values({ b: 1, a: 2, 1: 3 })
Object.values("ab")
Object.values([5, , 6])
Object.values(undefined)
Object.keys({ b: 1, a: 2, 1: 3 })
Object.keys("ab")
Object.keys([5, , 6])
Object.keys(null)
Object.keys(5)
Object.keys(Object.create({ a: 1 }, { b: { enumerable: true, value: 1 } }))
Object.freeze(1)
let o = Object.freeze({ a: 1, get b() { return 1 } }); [Object.isFrozen(o), Object.getOwnPropertyDescriptors(o).a, Object.isExtensible(o)]
let a = Object.freeze([1, 2]); [Object.isFrozen(a), Object.isSealed(a), Object.getOwnPropertyDescriptor(a, 0)]
"use strict"; let a = Object.freeze([1, 2]); a.push(3)
"use strict"; let a = Object.freeze([1, 2]); a[0] = 5
"use strict"; let a = Object.seal([1, 2]); a[0] = 5; a
"use strict"; let a = Object.seal([1, 2]); a[2] = 5; a
let a = Object.seal([1, 2]); a.pop()
let o = Object.seal({ a: 1 }); [Object.isFrozen(o), Object.isSealed(o), Object.getOwnPropertyDescriptor(o, "a")]
[Object.isFrozen(1), Object.isSealed("a"), Object.isExtensible(1), Object.seal(5), Object.preventExtensions("a")]
[Object.isFrozen({}), Object.isSealed({}), Object.isFrozen(Object.preventExtensions({})), Object.isSealed(Object.preventExtensions({ a: 1 }))]
Object.isFrozen(Object.preventExtensions([])) //= false
Object.isFrozen(Object.freeze(new Uint8Array(0)))
Object.freeze(new Uint8Array(2))
Object.fromEntries([["a", 1], ["b", 2], ["a", 3]])
Object.fromEntries(new Map([["x", 1], [2, 3]]))
Object.fromEntries()
Object.fromEntries(null) //= throws TypeError: null is not iterable
Object.fromEntries(5)
Object.fromEntries([1])
Object.fromEntries([[Symbol.iterator, 1]])
Object.fromEntries({ [Symbol.iterator]() { let i = 0; return { next() { return i++ < 2 ? { value: [i, i], done: false } : { done: true } } } } })
let l = []; try { Object.fromEntries({ [Symbol.iterator]() { return { next() { return { value: 1, done: false } }, return() { l.push("closed") } } } }) } catch (e) { l.push(e.message) } l
Object.getOwnPropertyDescriptor({ a: 1 }, "a")
Object.getOwnPropertyDescriptor({}, "a")
Object.getOwnPropertyDescriptor("abc", 1)
Object.getOwnPropertyDescriptor("abc", "length")
Object.getOwnPropertyDescriptor(null, "a")
Object.getOwnPropertyDescriptor({ get a() {}, set a(v) {} }, "a")
Object.getOwnPropertyDescriptors({ a: 1, b: 2 })
Object.getOwnPropertyDescriptors(null)
Object.getOwnPropertyNames("ab")
Object.getOwnPropertyNames([1, 2])
Object.getOwnPropertyNames(undefined)
Object.getOwnPropertySymbols({ [Symbol.iterator]: 1, a: 1 })
Object.getPrototypeOf("a") === String.prototype
Object.getPrototypeOf(null)
Object.groupBy([1, 2, 3], (x) => x % 2 ? "odd" : "even")
Object.getPrototypeOf(Object.groupBy([], () => 1))
Object.groupBy([1, 2, 3], (x, i) => i)
Object.groupBy(null, () => 1)
Object.groupBy([1], 1)
Object.groupBy(5, () => 1)
Object.groupBy("hello", (c) => c)
Map.groupBy([1, 2, 3], (x) => x % 2).get(1)
Map.groupBy([1, 2, 3], (x) => x % 2 ? -0 : 5).get(0)
Object.hasOwn({ a: 1 }, "a")
Object.hasOwn("abc", 5)
Object.hasOwn(null, "a")
[Object.is(NaN, NaN), Object.is(0, -0), Object.is("a", "a"), Object.is({}, {}), Object.is(1n, 1n), Object.is()]
Object.setPrototypeOf({}, null)
Object.setPrototypeOf(null, null)
Object.setPrototypeOf({}, 1)
Object.setPrototypeOf(1, null)
Object.setPrototypeOf({})
let a = {}; let b = Object.create(a); Object.setPrototypeOf(a, b)
Object.setPrototypeOf(Object.preventExtensions({}), null)
Object.setPrototypeOf(Object.prototype, {})
Object.setPrototypeOf(Object.prototype, null) === Object.prototype
({ a: 1 }).hasOwnProperty("a")
[1, 2].hasOwnProperty(1)
"ab".hasOwnProperty(1)
Object.prototype.hasOwnProperty.call(null, "a")
Object.prototype.hasOwnProperty.call(null, { toString() { throw 5 } })
Object.prototype.isPrototypeOf.call(null, {})
Object.prototype.isPrototypeOf.call(null, 1)
Object.prototype.isPrototypeOf([])
Array.prototype.isPrototypeOf(new Proxy([], {}))
[({ a: 1 }).propertyIsEnumerable("a"), [].propertyIsEnumerable("length"), ({}).propertyIsEnumerable("a"), "ab".propertyIsEnumerable(0)]
Object.prototype.propertyIsEnumerable.call(undefined, "a")
Object.prototype.toLocaleString.call(5)
Object.prototype.toLocaleString.call(null)
Object.prototype.toLocaleString.call({ toString: 5 })
[undefined, null, 1, "a", true, [], function() {}, new Error, /a/, Object(1), Object(false), Object("")].map((v) => Object.prototype.toString.call(v))
Object.prototype.toString.call((function() { return arguments })())
Object.prototype.toString.call({ [Symbol.toStringTag]: "X" })
Object.prototype.toString.call({ [Symbol.toStringTag]: 5 })
Object.prototype.toString.call(Object.create({ get [Symbol.toStringTag]() { return "Y" } }))
Object.prototype.toString.call(1n) + Object.prototype.toString.call(new Map) + Object.prototype.toString.call(Promise.resolve())
Object.prototype.valueOf.call(undefined)
typeof Object.prototype.valueOf.call(1)
let o = {}; o.__defineGetter__("a", function() { return 5 }); o.__defineSetter__("a", function(v) {}); [o.a, typeof o.__lookupGetter__("a"), typeof o.__lookupSetter__("a"), Object.getOwnPropertyDescriptor(o, "a").enumerable]
({}).__defineGetter__("a", 1)
({}).__defineSetter__("a", 1)
Object.prototype.__defineGetter__.call(null, "a", function() {})
({ a: 1 }).__lookupGetter__("a")
Object.create({ get x() { return 1 } }).__lookupGetter__("x")()
({}).__proto__ === Object.prototype
let o = {}; o.__proto__ = null; Object.getPrototypeOf(o)
let o = {}; o.__proto__ = 5; Object.getPrototypeOf(o) === Object.prototype
Object.getOwnPropertyDescriptor(Object.prototype, "__proto__").get.name + Object.getOwnPropertyDescriptor(Object.prototype, "__proto__").set.name
Object.getOwnPropertyDescriptor(Object.prototype, "__proto__").get.call(undefined)
Object.getOwnPropertyDescriptor(Object.prototype, "__proto__").set.call(undefined, {})
Object.getOwnPropertyDescriptor(Object.prototype, "__proto__").set.call(1, {})
Object.getOwnPropertyDescriptor(Object, "prototype")
new (function F() {})().constructor.name
let o = { a: 1, b: { c: 2 } }; let c = { ...o, d: 3 }; [c, c.b === o.b]
let o = { x: 1 }; for (let i = 0; i < 40; i++) o["k" + i] = i; delete o.k3; [Object.keys(o).length, Object.keys(o)[4], Object.values(o)[4], Object.entries(o)[5]]
let o = {}; o[5] = 1; o[1] = 2; o[4294967295] = 3; o[4294967294] = 4; o["-1"] = 5; o["01"] = 6; Object.keys(o)
let o = {}; o[1000000] = 1; o[3] = 2; o.a = 1; [Object.keys(o), Object.entries(o)]
let f = () => /a\/b/gi; for (let i = 0; i < 50; i++) f(); let r = f(), q = f(); [r !== q, r.lastIndex, r.source, String(r), r.exec("xA/B").index, r.lastIndex, q.lastIndex, Object.keys(r)]
let f = (o) => { try { return o.x } catch (e) { return e.message } }; for (let i = 0; i < 50; i++) f({ x: 1 }) + f(null) + f(undefined); [f(null), f(undefined), f({ x: 5 }), f(1)]
let f = (o) => { try { return o.x() } catch (e) { return e.message } }; for (let i = 0; i < 50; i++) f(null); [f(null), f(undefined), f({ x: 5 }), f({ x: () => 3 })]
let f = (o, v) => { try { o.x = v; return o.x } catch (e) { return e.message } }; for (let i = 0; i < 50; i++) f(null) + f({}, 1); [f(null), f(undefined), f({}, 5), f(1, 2)]
let f = (o, k) => { try { return o[k] } catch (e) { return e.message } }; for (let i = 0; i < 50; i++) f(null, "a") + f([1], 0) + f(undefined, 1); [f(null, "a"), f(undefined, 1), f([7], 0), f({ a: 6 }, "a")]
class X { #x = 1; set(o, v) { o.#x = v } get(o) { return o.#x } } let x = new X, objs = []; for (let i = 0; i < 6; i++) objs.push(new (class extends X { #y = i; ["p" + i] = 1 })); for (let k = 0; k < 60; k++) for (let o of objs) { x.set(o, k); x.get(o) } let y = new class { }, r = []; for (let i = 0; i < 3; i++) { try { r.push(x.get(y)) } catch (e) { r.push(e.message) } } for (let i = 0; i < 3; i++) { try { x.set(y, 1); r.push("stored") } catch (e) { r.push(e.message) } } r
let r = []; for (let n of [4294967294, 4294967295, 4294967296, 9007199254740991]) { class D { [n]() { return 7 } static get [n]() { return 8 } } r.push(Object.getOwnPropertyNames(D.prototype), D.prototype[n](), D[n], Object.keys(Object.groupBy([n], (k) => k)), Object.keys({ [n]: 1, 5: 2, a: 3 })) } r
