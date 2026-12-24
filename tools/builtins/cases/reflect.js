// One program per line; its value is compared with Node.
Reflect.ownKeys(Reflect)
Reflect.apply(Math.max, null, [1, 5, 2])
Reflect.apply(1, null, [])
Reflect.apply(Math.max, null)
Reflect.apply(Math.max, null, 5)
Reflect.apply(function(...a) { return a.length }, null, { length: 3 })
Reflect.apply(function() { return this }, 7, []) == 7
Reflect.construct(Array, [3]).length
Reflect.construct(Array, [])
Reflect.construct(1, [])
Reflect.construct(Array)
Reflect.construct(Array, [], 1)
Reflect.construct(Array, [], Math.max)
Reflect.construct(Map, [[[1, 2]]]).get(1)
Reflect.getPrototypeOf(Reflect.construct(Array, [], Object)) === Object.prototype
Reflect.getPrototypeOf(Reflect.construct(Object, [], Array)) === Array.prototype
let o = {}; [Reflect.defineProperty(o, "a", { value: 1 }), o.a, Object.getOwnPropertyDescriptor(o, "a")]
let o = Object.freeze({}); Reflect.defineProperty(o, "a", { value: 1 })
Reflect.defineProperty(1, "a", {})
Reflect.defineProperty({}, "a", 1)
Reflect.defineProperty({}, "a", { get: 1 })
Reflect.defineProperty({}, "a", { get: function() {}, value: 1 })
let o = { a: 1 }; [Reflect.deleteProperty(o, "a"), o]
let o = Object.freeze({ a: 1 }); [Reflect.deleteProperty(o, "a"), Reflect.deleteProperty(o, "b"), o]
Reflect.deleteProperty(1, "a")
Reflect.get({ a: 5 }, "a")
Reflect.get([1, 2, 3], 1)
Reflect.get(1, "a")
Reflect.get({ get a() { return this.b }, b: 1 }, "a", { b: 2 })
Reflect.set(1, "a", 1)
let o = {}; [Reflect.set(o, "a", 1), o]
let o = Object.freeze({ a: 1 }); [Reflect.set(o, "a", 2), Reflect.set(o, "b", 2), o]
let r = {}; let o = { a: 1 }; [Reflect.set(o, "a", 2, r), o, r]
let o = { a: 1 }; Reflect.set(o, "a", 2, 5)
let r = {}; Object.defineProperty(r, "a", { get: function() { return 1 }, configurable: true }); [Reflect.set({}, "a", 2, r), r.a]
let r = {}; Object.defineProperty(r, "a", { value: 1, writable: false }); [Reflect.set({}, "a", 2, r), r.a]
let r = {}; Object.defineProperty(r, "a", { value: 1, writable: true }); [Reflect.set({}, "a", 2, r), Object.getOwnPropertyDescriptor(r, "a")]
let a = [1, 2, 3]; [Reflect.set(a, "length", 1), a]
let a = [1, 2, 3]; Reflect.set(a, "length", -1)
Reflect.has({ a: 1 }, "a")
Reflect.has({ a: 1 }, "toString")
Reflect.has("a", "length")
Reflect.getOwnPropertyDescriptor({ a: 1 }, "a")
Reflect.getOwnPropertyDescriptor({ a: 1 }, "b")
Reflect.getOwnPropertyDescriptor("a", "b")
Reflect.getPrototypeOf([]) === Array.prototype
Reflect.getPrototypeOf(1)
let o = {}; [Reflect.setPrototypeOf(o, null), Reflect.getPrototypeOf(o)]
let o = {}; Reflect.setPrototypeOf(o, 1)
Reflect.setPrototypeOf(1, null)
let o = Object.preventExtensions({}); [Reflect.setPrototypeOf(o, null), Reflect.setPrototypeOf(o, Object.prototype)]
let a = {}; let b = Object.create(a); Reflect.setPrototypeOf(a, b)
let o = {}; [Reflect.isExtensible(o), Reflect.preventExtensions(o), Reflect.isExtensible(o)]
Reflect.isExtensible(1)
Reflect.preventExtensions(1)
let s = Symbol("s"); Reflect.ownKeys({ b: 1, 2: 1, a: 1, 1: 1, [s]: 1, 10: 1 })
Reflect.ownKeys([5, 6])
Reflect.ownKeys(function f(a, b) {})
Reflect.ownKeys("abc")
Reflect.ownKeys(new String("ab"))
Object.prototype.toString.call(Reflect)
Reflect.ownKeys(Reflect).map((k) => typeof Reflect[k] === "function" ? Reflect[k].name + Reflect[k].length : k)
