// One program per line; its value is compared with Node.
Proxy()
new Proxy()
new Proxy({}, 1)
new Proxy(1, {})
[Proxy.length, Proxy.name, Reflect.ownKeys(Proxy)]
new Proxy({ a: 1 }, {}).a
new Proxy({ a: 1 }, { get: function(t, k, r) { return k + (typeof t) } }).foo
new Proxy({}, { get: 1 }).a
new Proxy({ a: 1 }, { get: null }).a
let t = {}; Object.defineProperty(t, "a", { value: 1 }); new Proxy(t, { get: function() { return 2 } }).a
let t = {}; Object.defineProperty(t, "a", { set: function() {} }); new Proxy(t, { get: function() { return 2 } }).a
let l = []; let p = new Proxy({}, { set: function(t, k, v, r) { l.push(k, v, r === p); return true } }); p.a = 1; l
let p = new Proxy({}, { set: function(t, k, v, r) { return false } }); Reflect.set(p, "a", 1)
let p = new Proxy({}, { set: function(t, k, v, r) { return false } }); (function() { "use strict"; p.a = 1 })()
let t = {}; Object.defineProperty(t, "a", { value: 1 }); new Proxy(t, { set: function() { return true } }).a = 2
let t = {}; Object.defineProperty(t, "a", { get: function() {} }); new Proxy(t, { set: function() { return true } }).a = 2
"a" in new Proxy({ a: 1 }, { has: function() { return false } })
let t = {}; Object.defineProperty(t, "a", { value: 1 }); "a" in new Proxy(t, { has: function() { return false } })
"a" in new Proxy(Object.preventExtensions({ a: 1 }), { has: function() { return false } })
delete new Proxy({ a: 1 }, { deleteProperty: function() { return true } }).a
delete new Proxy(Object.freeze({ a: 1 }), { deleteProperty: function() { return true } }).a
delete new Proxy(Object.preventExtensions({ a: 1 }), { deleteProperty: function() { return true } }).a
Reflect.deleteProperty(new Proxy({}, { deleteProperty: function() { return 0 } }), "a")
(function() { "use strict"; delete new Proxy({}, { deleteProperty: function() { return 0 } }).a })()
Object.keys(new Proxy({}, { ownKeys: function() { return ["a", "b"] } }))
Reflect.ownKeys(new Proxy({}, { ownKeys: function() { return ["a", "b"] } }))
Reflect.ownKeys(new Proxy({}, { ownKeys: function() { return ["a", "a"] } }))
Reflect.ownKeys(new Proxy({}, { ownKeys: function() { return ["a", 1] } }))
Reflect.ownKeys(new Proxy({}, { ownKeys: function() { return 1 } }))
Reflect.ownKeys(new Proxy(Object.freeze({ a: 1 }), { ownKeys: function() { return [] } }))
Reflect.ownKeys(new Proxy(Object.preventExtensions({ a: 1 }), { ownKeys: function() { return ["a", "b"] } }))
Reflect.ownKeys(new Proxy(Object.preventExtensions({ a: 1 }), { ownKeys: function() { return [] } }))
Object.getOwnPropertyDescriptor(new Proxy({}, { getOwnPropertyDescriptor: function() { return { value: 1, configurable: true } } }), "a")
Object.getOwnPropertyDescriptor(new Proxy({}, { getOwnPropertyDescriptor: function() { return { value: 1 } } }), "a")
Object.getOwnPropertyDescriptor(new Proxy({}, { getOwnPropertyDescriptor: function() { return 1 } }), "a")
Object.getOwnPropertyDescriptor(new Proxy(Object.freeze({ a: 1 }), { getOwnPropertyDescriptor: function() {} }), "a")
Object.getOwnPropertyDescriptor(new Proxy(Object.preventExtensions({ a: 1 }), { getOwnPropertyDescriptor: function() {} }), "a")
Object.getOwnPropertyDescriptor(new Proxy(Object.preventExtensions({}), { getOwnPropertyDescriptor: function() { return { value: 1, configurable: true } } }), "a")
Object.defineProperty(new Proxy({}, { defineProperty: function() { return false } }), "a", { value: 1 })
Object.defineProperty(new Proxy({}, { defineProperty: function() { return true } }), "a", { value: 1 })
Object.defineProperty(new Proxy({}, { defineProperty: function() { return true } }), "a", { value: 1, configurable: true })
Object.defineProperty(new Proxy(Object.preventExtensions({}), { defineProperty: function() { return true } }), "a", { value: 1, configurable: true })
Object.defineProperty(new Proxy({ a: 1 }, { defineProperty: function() { return true } }), "a", { value: 1, configurable: false })
let l; Object.defineProperty(new Proxy({}, { defineProperty: function(t, k, d) { l = d; return true } }), "a", { value: 1, configurable: true, foo: 1 }); l
Object.getPrototypeOf(new Proxy({}, { getPrototypeOf: function() { return Array.prototype } })) === Array.prototype
Object.getPrototypeOf(new Proxy({}, { getPrototypeOf: function() { return 1 } }))
Object.getPrototypeOf(new Proxy(Object.preventExtensions({}), { getPrototypeOf: function() { return null } }))
new Proxy({}, { getPrototypeOf: function() { return Array.prototype } }) instanceof Array
Object.setPrototypeOf(new Proxy({}, { setPrototypeOf: function() { return false } }), null) //= throws TypeError: 'setPrototypeOf' on proxy: trap returned falsish
Reflect.setPrototypeOf(new Proxy({}, { setPrototypeOf: function() { return false } }), null)
Reflect.setPrototypeOf(new Proxy(Object.preventExtensions({}), { setPrototypeOf: function() { return true } }), null)
Object.isExtensible(new Proxy({}, { isExtensible: function() { return false } }))
Object.isExtensible(new Proxy({}, { isExtensible: function() { return 1 } }))
Object.preventExtensions(new Proxy({}, { preventExtensions: function() { return false } }))
Reflect.preventExtensions(new Proxy({}, { preventExtensions: function() { return false } }))
Reflect.preventExtensions(new Proxy({}, { preventExtensions: function() { return true } }))
new Proxy(function(a) { return a + 1 }, {})(1)
new Proxy(function(a) { return a + 1 }, { apply: function(t, r, a) { return [r, a, typeof t] } })(1, 2)
let r; try { new Proxy({}, {})() } catch (e) { r = e.name } r
let r; try { new Proxy({}, { apply: function() {} })() } catch (e) { r = e.name } r
let r; try { new (new Proxy({}, {}))() } catch (e) { r = e.name } r
new (new Proxy(function() {}, { construct: function() { return 1 } }))()
new (new Proxy(function() {}, { construct: function(t, a, n) { return { a: a, n: typeof n } } }))(1, 2)
let p = new Proxy(function() {}, { construct: function(t, a, n) { return { same: n === p } } }); new p()
typeof new Proxy(function() {}, {}) + typeof new Proxy({}, {})
Array.isArray(new Proxy([], {}))
let r = Proxy.revocable({ a: 1 }, {}); [r.proxy.a, r.revoke(), r.revoke()]
let r = Proxy.revocable({ a: 1 }, {}); r.revoke(); r.proxy.a
let r = Proxy.revocable({ a: 1 }, {}); r.revoke(); r.proxy.a = 1
let r = Proxy.revocable({ a: 1 }, {}); r.revoke(); "a" in r.proxy
let r = Proxy.revocable({ a: 1 }, {}); r.revoke(); delete r.proxy.a
let r = Proxy.revocable({ a: 1 }, {}); r.revoke(); Object.keys(r.proxy)
let r = Proxy.revocable({ a: 1 }, {}); r.revoke(); Object.getPrototypeOf(r.proxy)
let r = Proxy.revocable({ a: 1 }, {}); r.revoke(); Object.setPrototypeOf(r.proxy, null)
let r = Proxy.revocable({ a: 1 }, {}); r.revoke(); Object.isExtensible(r.proxy)
let r = Proxy.revocable({ a: 1 }, {}); r.revoke(); Object.preventExtensions(r.proxy)
let r = Proxy.revocable({ a: 1 }, {}); r.revoke(); Object.defineProperty(r.proxy, "a", {})
let r = Proxy.revocable({ a: 1 }, {}); r.revoke(); Object.getOwnPropertyDescriptor(r.proxy, "a")
let r = Proxy.revocable([], {}); r.revoke(); Array.isArray(r.proxy)
let r = Proxy.revocable(function() {}, {}); r.revoke(); [typeof r.proxy, r.revoke.length, r.revoke.name]
let r = Proxy.revocable(function() {}, {}); r.revoke(); r.proxy()
let r = Proxy.revocable({}, {}); r.revoke(); typeof new Proxy(r.proxy, {})
Reflect.ownKeys(Proxy.revocable({}, {}))
Proxy.revocable({}, 1)
JSON.stringify(new Proxy({ a: 1, b: [2] }, {}))
JSON.stringify(new Proxy([1, 2], {}))
Object.assign({}, new Proxy({ a: 1 }, { get: function(t, k) { return k + "!" } }))
let l = []; let h = new Proxy({}, { get: function(t, k) { l.push(k) } }); let p = new Proxy({ a: 1 }, h); p.a; p.a = 2; "a" in p; delete p.a; Object.keys(p); Object.getPrototypeOf(p); Object.isExtensible(p); Object.freeze(p); l
let l = []; let p = new Proxy([3, 1, 2], { get: function(t, k, r) { l.push(String(k)); return Reflect.get(t, k, r) } }); p.sort(); l
let l = []; let p = new Proxy([1, 2], { get: function(t, k, r) { l.push(String(k)); return Reflect.get(t, k, r) }, has: function(t, k) { l.push("has " + k); return k in t } }); p.concat([3]); p.indexOf(2); p.slice(1); l
Object.create(new Proxy({}, { get: function(t, k, r) { return Object.keys(r) } }), { z: { value: 1, enumerable: true } }).foo
let l = []; let o = Object.create(new Proxy({}, { set: function(t, k, v, r) { l.push(k, v, r === o); return true } })); o.x = 1; [l, Object.keys(o)]
Object.prototype.toString.call(new Proxy([], {})) + Object.prototype.toString.call(new Proxy(function() {}, {})) + Object.prototype.toString.call(new Proxy(new Map(), {}))
Object.entries(new Proxy({ a: 1, b: 2 }, { getOwnPropertyDescriptor: function(t, k) { return { value: 5, enumerable: k == "a", configurable: true } } }))
let p = new Proxy({}, { set: function(t, k, v, r) { return false } }); p.a = 1
new Proxy({}, {})()
new Proxy({}, { apply: function() {} })()
new (new Proxy({}, {}))()
class A { constructor(x) { this.x = x } }; let P = new Proxy(A, {}); class B extends P { }; let b = new B(5); [b.x, b instanceof A, b instanceof P]
let { a, ...r } = new Proxy({ a: 1, b: 2, c: 3 }, { get: (t, k) => t[k] * 2 }); [a, r]
let l = []; for (let k in new Proxy({ a: 1, b: 2 }, { ownKeys(t) { l.push("ownKeys"); return Reflect.ownKeys(t) }, getOwnPropertyDescriptor(t, k) { l.push(k); return Reflect.getOwnPropertyDescriptor(t, k) } })) l.push("for " + k); l
[...new Proxy([1, 2, 3], {})]
new Proxy(Object.create(null), {}).__lookupGetter__ === undefined && [Object.prototype.__lookupGetter__.call(new Proxy(Object.create(null), {}), "x"), Object.prototype.__lookupSetter__.call(new Proxy(Object.create(null), {}), "x")].map(String)
let p = new Proxy({}, {}); p.__proto__ = p; try { p instanceof Object } catch (e) { e.constructor === RangeError }
let n = 0, a = [3]; Object.defineProperty(a, Symbol.iterator, { get() { n++; return Array.prototype[Symbol.iterator] } }); let f = (...x) => x, r = []; for (let g of [() => f(...a), () => new Array(...a), () => f(1, ...a), () => f(...a, 2)]) { n = 0; g(); r.push(n) } r
let c = 0, old = Object.getPrototypeOf(globalThis), r = []; try { Object.setPrototypeOf(globalThis, new Proxy({}, { has(t, k) { if (k === "missing1") c++; return k in Object.prototype }, get(t, k) { return Object.prototype[k] } })); function f() { missing1 } for (let i = 0; i < 60; i++) try { f(); r.push("no") } catch (e) { if (i % 20 === 0) r.push(e.message) } } catch (e) { r.push(e.message) } finally { try { Object.setPrototypeOf(globalThis, old) } catch { } } r.push(c); r
let p = new Proxy(function () {}, { apply: 1, construct: "x" }), t = f => { try { return f() } catch (e) { return e.name + e.message } }; [t(() => p()), t(() => new p), t(() => Reflect.apply(p, 1, [])), t(() => [1].map(p)), t(() => Reflect.construct(p, [])), t(() => new Proxy({}, { get: 1 }).x)]
(() => { let log = []; const { proxy, revoke } = Proxy.revocable({ a: 1 }, new Proxy({}, { get(t, k) { log.push(k); revoke(); } })); return [Reflect.has(proxy, "a"), log] })()
(() => { let r = []; for (const op of [(p) => p.a, (p) => "a" in p, (p) => delete p.a, (p) => Object.getPrototypeOf(p), (p) => Object.isExtensible(p), (p) => Object.keys(p)]) { const { proxy, revoke } = Proxy.revocable({ a: 1 }, { get get() { revoke() }, get has() { revoke() }, get deleteProperty() { revoke() }, get getPrototypeOf() { revoke() }, get isExtensible() { revoke() }, get ownKeys() { revoke() } }); try { r.push(op(proxy)) } catch (e) { r.push(e.message) } } return r })()
