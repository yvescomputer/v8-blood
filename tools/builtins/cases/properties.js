// Inline caches of the interpreter: every program goes through one site often, with maps and values that change. One program per line; its value is compared with Node.
// These two come first, since cases further down put elements on Array.prototype, which ends some fast paths.
let it = [1, 2].values(); [it.toString(), it[Symbol.iterator]() === it, it.next(), it.toArray(), it.next()]
let it = [1, 2][Symbol.iterator](), f = () => it.next(), r = [f(), f(), f(), f()]; it = [1, 2].entries(); r.push(f(), f(), f()); it = [5, 6].keys(); r.push(f(), f(), f()); it = [1, 2, 3].values(); r.push(f()); it.next = () => "own"; r.push(f()); r
let f = (o) => o.x, r = []; for (let i = 0; i < 20; i++) r.push(f({ x: i })); r
let f = (o) => o.x, r = []; for (let o of [{ x: 1 }, { y: 1, x: 2 }, { z: 1, x: 3 }, { w: 1, x: 4 }, { v: 1, x: 5 }, { u: 1, x: 6 }, {}, "s", 5, [1]]) for (let i = 0; i < 3; i++) r.push(f(o)); r
let f = (o) => o.x, p = { x: 1 }, o = Object.create(p), r = [f(o), f(o)]; p.x = 2; r.push(f(o)); delete p.x; r.push(f(o)); Object.prototype.x = 9; r.push(f(o)); delete Object.prototype.x; r.push(f(o)); o.x = 3; r.push(f(o)); r
let f = (o) => o.x, n = 0, o = { get x() { return ++n } }, r = [f(o), f(o), f(o)]; Object.defineProperty(o, "x", { get: () => "new" }); r.push(f(o)); r
let f = (o) => o.x, r = [], o = {}; for (let i = 0; i < 3; i++) r.push(f(o)); o.x = 1; for (let i = 0; i < 3; i++) r.push(f(o)); r
let f = (o) => o.length, r = []; for (let i = 0; i < 3; i++) for (let o of [[1, 2], "abc", (a) => 1, new Uint8Array(4), { length: 7 }, new String("ab")]) r.push(f(o)); r
let f = (o, v) => { o.x = v }, r = []; for (let v of [1, 2.5, "s", null, {}, 3n, 1e10]) { let o = { x: 0 }; f(o, v); r.push(typeof o.x) }; r
let f = (o, v) => { o.x = v }, o = { x: 1 }, r = []; for (let v of [1, 2, 2.5, 3, -0, NaN, "s", 4]) { f(o, v); r.push(o.x) }; r
let f = (o, v) => { o.n = v; return o }, r = []; for (let i = 0; i < 6; i++) r.push(f(i % 2 ? { a: 1 } : { b: 1 }, i)); r
let f = (o, v) => { o.x = v }, l = [], p = { set x(v) { l.push(v) } }; for (let i = 0; i < 4; i++) f(Object.create(p), i); l
let f = (o, v) => { "use strict"; o.x = v }, o = { x: 1 }; f(o, 1); f(o, 2); Object.freeze(o); f(o, 3)
let f = (o, v) => { o.x = v }, o = { x: 1 }; f(o, 1); f(o, 2); Object.freeze(o); f(o, 3); o
let f = (o, v) => { "use strict"; o.x = v }, p = {}, o = () => Object.create(p); f(o(), 1); f(o(), 2); Object.defineProperty(p, "x", { value: 1 }); f(o(), 3)
let f = (a, i) => a[i], r = []; for (let a of [[1, 2], [1.5, 2.5], ["a", "b"], [1, , 3], new Float64Array([4, 5]), "xy", { 0: "p", 1: "q" }]) for (let i of [0, 1, 2, -1, "0", 1.5]) r.push(f(a, i)); r
let f = (a, i) => a[i], a = [1, , 3], r = [f(a, 1), f(a, 1)]; Array.prototype[1] = "proto"; r.push(f(a, 1)); delete Array.prototype[1]; r.push(f(a, 1)); r
let f = (a, i, v) => { a[i] = v; return a }, r = []; for (let v of [1, 2.5, "s", undefined, -0]) r.push(f([1, 2, 3], 1, v)); r
let f = (a, i, v) => { a[i] = v }, a = []; for (let i = 0; i < 10; i++) f(a, i, i * 1.5); f(a, 12, "x"); [a.length, a]
let f = (a, i, v) => { a[i] = v }, a = [1, 2, 3]; for (let i of ["x", "1", 1.5, -1, 4294967295, 4294967294]) f(a, i, i); [a.length, Object.keys(a)]
let f = (a, i, v) => { a[i] = v }, a = new Uint8Array(4); for (let [i, v] of [[0, 300], [1, -1], [2, 1.9], [3, "7"], [4, 1], [-1, 1]]) f(a, i, v); [...a]
let f = (a, i, v) => { a[i] = v }, a = new Uint8ClampedArray(4); for (let [i, v] of [[0, 300], [1, -1], [2, 1.5], [3, 2.5]]) f(a, i, v); [...a]
let f = (a, v) => { a[0] = v }, a = new BigInt64Array(1); f(a, 5n); f(a, 1n << 63n); a[0]
let f = (a, v) => { a[0] = v }; f(new BigInt64Array(1), 5)
let f = (o, k) => o[k], o = { a: 1, b: 2, c: 3 }, r = []; for (let i = 0; i < 9; i++) r.push(f(o, "abcd"[i % 4])); r
let f = (o, k) => o[k], o = {}, r = 0; for (let i = 0; i < 300; i++) o["k" + i] = i; for (let i = 0; i < 300; i++) r += f(o, "k" + i); [r, f(o, "k300")]
let f = (o, k, v) => { o[k] = v }, o = {}; for (let i = 0; i < 100; i++) f(o, "k" + i % 50, i); [Object.keys(o).length, o.k7, o.k49]
let f = (o, k, v) => { o[k] = v }, p = {}, o = Object.create(p); for (let i = 0; i < 40; i++) f(o, "k" + i, i); Object.defineProperty(p, "z", { set(v) { this.k0 = "setter" }, configurable: true }); f(o, "z", 1); [o.k0, Object.keys(o).length]
let f = (o, k, v) => { "use strict"; o[k] = v }, o = {}; for (let i = 0; i < 40; i++) f(o, "k" + i, i); Object.defineProperty(o, "k3", { writable: false }); f(o, "k3", 1)
let s = Symbol(), f = (o, k) => o[k], o = { [s]: 1, 1: 2, "-0": 3, "01": 4 }; [f(o, s), f(o, 1), f(o, "1"), f(o, -0), f(o, "-0"), f(o, "01"), f(o, 1n)]
let f = (o, k) => k in o, o = { a: 1 }, r = []; for (let k of ["a", "b", "toString", "a", 0]) r.push(f(o, k)); r.push(f([1, , 2], 1), f([1, , 2], 2), f(new Uint8Array(2), 2)); r
let f = (x) => ({ a: x, b: 1, c: { d: x } }), r = []; for (let v of [1, 2, 2.5, "s", {}, 3]) r.push(f(v)); r
let f = (x) => [x, 1, [x]], r = []; for (let v of [1, 2, 2.5, "s", 3]) r.push(f(v)); r
let f = () => [], r = []; for (let i = 0; i < 3; i++) { let a = f(); a.push(i); r.push(a) }; r
let f = () => ({ a: [1, 2] }), x = f(); x.a.push(3); [x, f()]
let f = (o) => ({ ...o }), r = []; for (let o of [{ a: 1 }, { a: 1 }, { a: 2.5 }, { b: "x" }, [1, 2], null, "ab"]) r.push(f(o)); r
let f = (o) => { let { a, ...r } = o; return r }, l = []; for (let o of [{ a: 1, b: 2 }, { a: 1, b: 3 }, { c: 1 }]) l.push(f(o)); l
let r = []; for (let i = 0; i < 4; i++) { globalThis.gg = i % 2 ? "s" : i; r.push(gg) }; delete globalThis.gg; try { gg } catch (e) { r.push(e.message) }; r
var gv = 1; let f = () => gv, r = [f(), f()]; gv = 2; r.push(f()); gv = "x"; r.push(f()); Object.defineProperty(globalThis, "gv", { get: () => "getter" }); r.push(f()); r
let f = () => { gs = 1 }; f(); f(); [gs, delete globalThis.gs, typeof gs]
let f = (a, b) => a + b, r = []; for (let [a, b] of [[1, 2], [1.5, 2], ["a", 1], [1, "a"], [null, 1], [[], {}], [1n, 2n]]) r.push(f(a, b)); r
let f = (a, b) => a < b, r = []; for (let [a, b] of [[1, 2], [1.5, 2], ["a", "b"], [1, "a"], [null, 1], [1n, 2], [NaN, 1]]) r.push(f(a, b)); r
let f = (a, b) => a == b, r = []; for (let [a, b] of [[1, 1], [1, "1"], [null, undefined], [null, 0], ["a", "a"], [{}, {}], [NaN, NaN], [true, 1], [1n, 1]]) r.push(f(a, b)); r
let f = (a, b) => a === b, x = {}, r = []; for (let [a, b] of [[1, 1], [1, "1"], [0, -0], ["ab", "a" + "b"], [x, x], [{}, {}], [NaN, NaN], [1n, 1n], [1.5, 1.5]]) r.push(f(a, b)); r
let f = (x) => [-x, ~x, x++, x--, !x], r = []; for (let v of [1, 1.5, "3", null, -0, 2147483647, -2147483648]) r.push(f(v)); r
let f = (x) => -x; [f(1n), f(0), f("a")]
let f = (g) => g(1), r = []; for (let g of [(x) => x, (x) => x + 1, Math.sqrt, String, function() { return typeof this }, class { static f() {} }.f]) r.push(f(g)); r
let f = (o) => o.m(), r = []; for (let o of [{ m: () => 1 }, { m() { return this.v }, v: 2 }, new (class { m() { return 3 } }), new Proxy({ m: () => 4 }, {})]) r.push(f(o), f(o)); r
let l = [], f = (o) => o.x, p = new Proxy({ x: 1 }, { get(t, k, r) { l.push(k); return t[k] } }); [f(p), f(p), f(Object.create(p)), l]
let l = [], f = (o) => { o.x = 1 }, p = new Proxy({}, { set(t, k, v, r) { l.push(k, r === p); return true } }); f(p); f(p); f(Object.create(p)); l
let f = (C) => new C, r = []; for (let C of [function() { this.a = 1 }, class { b = 2 }, Array, Object, function() { return { c: 3 } }]) r.push(f(C), f(C)); r
function F() {}; let a = new F; F.prototype = { x: 1 }; let b = new F; [a.x, b.x, a instanceof F, b instanceof F]
let o = {}; for (let i = 0; i < 30; i++) o["p" + i] = i; for (let i = 0; i < 30; i += 2) delete o["p" + i]; o.p0 = "again"; Object.keys(o)
let a = []; a[5] = 1; a.x = 2; a[2] = 3; [Object.keys(a), a.length, a.indexOf(undefined), a.includes(undefined)]
let a = [1, 2, 3]; a.length = 1; a[3] = 4; [a, a.length, 1 in a]
let a = [1, 2, 3]; Object.defineProperty(a, 1, { get: () => "g" }); [a[0], a[1], a.map((x) => x)]
let a = [3, 1, 2]; Object.freeze(a); try { a.sort() } catch (e) { e.message }
let f = (a) => { let s = 0; for (let x of a) s += x; return s }; [f([1, 2]), f([1.5, 2]), f(new Set([4, 5])), f(new Map([[1, 2]]).keys()), f(new Uint8Array([1, 2])), f("12")]
let f = (a) => { let r = []; for (let x of a) { r.push(x); if (r.length < 5) a.push(x + 1) } return r }; f([1])
let next = Object.getPrototypeOf([][Symbol.iterator]()).next, n = 0; let p = Object.getPrototypeOf([][Symbol.iterator]()); p.next = function() { n++; return next.call(this) }; let s = 0; for (let x of [1, 2, 3]) s += x; let [a, b] = [1, 2]; p.next = next; [s, n]
let c = 0, f = () => { let v = 0; return [() => v++, () => v, (x) => { v = x }] }, [i, g, s] = f(); i(); i(); let r = [g()]; s(1.5); i(); r.push(g()); s("a"); r.push(g()); s(null); r.push(g()); r
let f = (o, v) => { o.x = v }, l = [], p = { set x(v) { l.push("a" + v) } }, m = Object.create(p), o = () => Object.create(m); f(o(), 1); f(o(), 2); Object.defineProperty(p, "x", { set(v) { l.push("b" + v) } }); f(o(), 3); Object.defineProperty(m, "x", { set(v) { l.push("c" + v) } }); f(o(), 4); l
let f = (o, v) => { o.x = v; return Object.keys(o) }, p = {}, o = () => Object.create(p), r = [f(o(), 1), f(o(), 2)]; Object.defineProperty(p, "x", { set(v) {}, configurable: true }); r.push(f(o(), 3)); delete p.x; r.push(f(o(), 4)); r
let f = (o, k, v) => { o[k] = v }, l = [], p = { set x(v) { l.push("a" + v) } }, m = Object.create(p), o = () => Object.create(m); f(o(), "x", 1); f(o(), "x", 2); Object.defineProperty(m, "x", { set(v) { l.push("c" + v) } }); f(o(), "x", 4); l
let f = (a, i, v) => { a[i] = v; return a.length }, l = "", r = [f([], 0, 1), f([], 0, 2)]; Object.defineProperty(Array.prototype, 0, { set(v) { l += v }, configurable: true }); r.push(f([], 0, 3)); delete Array.prototype[0]; r.push(f([], 0, 4)); [r, l]
let r = [], f = (o) => o.x; for (let i = 0; i < 3; i++) { let o = {}; for (let k of ["a", "b", "c", "d"]) { let q = { [k + i]: 1, x: k }; r.push(f(q)) } }; r.join("")
let f = (g) => { try { g() } catch (e) { let x = e; return () => x } }, a = f(() => { throw 1 }), b = f(() => { let y = 2; with ({ z: 3 }) { throw [y, z] } }); [a(), b()]
let f = () => { let r = []; for (let i of [1, 2, 3]) { try { { let j = i * 2; (() => { throw () => j })() } } catch (e) { r.push(() => i + e()) } } return r.map((g) => g()) }; [f(), f()]
function* g(n) { for (let i = 0; i < n; i++) { let j = i; const got = yield () => [i, j]; if (got) j += got; try { yield j } finally { j = -1 } } }; let it = g(2), r = []; let a = it.next().value; r.push(it.next(5).value, a()); let b = it.next().value; r.push(a(), b(), it.next().value, it.next()); r
let r = []; for (let C of [Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array, Int32Array, Uint32Array, Float16Array, Float32Array, Float64Array]) { let a = new C(3), f = (a, i, v) => { a[i] = v; return a[i] }; for (let v of [-1, 200, 70000, -2147483648, 1.5, "7", undefined, null, 4294967296.5]) r.push(f(a, 1, v)) }; r
let r = []; for (let C of [Uint8Array, Int16Array, Float32Array, Float64Array, BigInt64Array]) { let b = new ArrayBuffer(16, { maxByteLength: 64 }), a = new C(b, 8), z = C == BigInt64Array ? 1n : 1, f = (i) => { a[i] = z; return [a[i], a.length] }; r.push(f(0), f(3)); b.resize(32); r.push(f(3)); b.resize(8); r.push(f(0)); b.resize(4); r.push(f(0)) }; r
let f = ([a, b = 9, ...c]) => [a, b, c], r = []; for (let x of [[1, 2], [1, , 3], [], "xy", new Set([1, 2, 3]), [undefined, undefined], [1.5, 2.5, 3.5], Object.assign([1], { __proto__: { [Symbol.iterator]: Array.prototype.values, length: 1 } })]) r.push(f(x)); r
let a = [1], it = a.values(), f = (n, i) => n.call(i), next = it.next, r = [f(next, it), f(next, it)]; a.push(2); r.push(f(next, it)); try { f(next, {}) } catch (e) { r.push(e.message) }; r
let a = [1, , 3], f = () => { let [x, y, z] = a; return [x, y, z] }, r = [f(), f()]; Array.prototype[1] = "p"; r.push(f()); delete Array.prototype[1]; r.push(f()); r
let f = (v) => { if (v) return 1; return v ? 2 : 3 }, g = (v) => !v, r = []; for (let v of [0, 1, -0, NaN, "", "a", null, undefined, {}, 0n, 1n, true, false, 1.5, Symbol()]) r.push(f(v), g(v)); r
"use strict"; let f = (o, k, v) => { o[k] = v }, a = Object.freeze([1, 2]), p = new Proxy({}, { set() { return false } }), r = []; for (let o of [[1, 2], [1, 2], a, a, p, p]) for (let k of [0, "x"]) try { f(o, k, 1); r.push(1) } catch (e) { r.push(e.message) }; r
let f = (o, k, v) => { o[k] = v; o.x = v }, a = Object.freeze([1, 2]), p = new Proxy({}, { set() { return false } }), r = []; for (let o of [[1, 2], [1, 2], a, a, p, p]) for (let k of [0, "x"]) try { f(o, k, 1); r.push(1) } catch (e) { r.push(e.message) }; r
