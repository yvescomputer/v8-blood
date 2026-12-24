// Calls, construction, classes and generators in the interpreter. One program per line; its value is compared with Node.
(function(a, b, c) { return [a, b, c, arguments.length] })(1, 2)
(function(a) { return [a, arguments.length, arguments[2]] })(1, 2, 3)
(function(a) { arguments[0] = 5; let x = a; a = 7; return [x, arguments[0], arguments.length] })(1)
(function(a) { "use strict"; arguments[0] = 5; let x = a; a = 7; return [x, arguments[0]] })(1)
(function(a, b) { arguments[1] = 5; return [b, arguments.length] })(1)
(function(a) { delete arguments[0]; arguments[0] = 2; return a })(1)
(function() { return this === globalThis })()
(function() { "use strict"; return this })()
(function() { return typeof this })["call"](1)
(function() { "use strict"; return typeof this }).call(1)
let f = (a, ...r) => [a, r]; [f(), f(1), f(1, 2, 3)]
let f = (a, b = a + 1, { c, d = c } = { c: 3 }) => [a, b, c, d]; [f(1), f(1, 2, { c: 4 }), f(1, void 0, { c: 5, d: 6 })]
let l = []; let f = (...a) => a; f(...[1, 2], 3, ...new Set([4, 5]), ..."ab")
Math.max(...[1, 5, 3], 4)
let r = []; r.push(...[1, 2, 3]); r
new Date(...[2020, 1, 1]).getFullYear()
let o = { f(...a) { return [this === o, a] } }; o.f(...[1, 2])
let o = { f() { return this.x }, x: 3 }; [o.f(), (0, o.f) === o.f, (o.f)(), o?.f(), o?.["f"]()]
undefined?.x.y.z()
let o = {}; o.a.b
let o = {}; o.a()
let o = { a: {} }; o.a.b()
let o = {}; new o.a
let o = null; o.f(1)
let o = undefined; o[Symbol.iterator]
let f = 5; f()
let f = {}; f(1)
let f = () => 1; new f
let f = async () => 1; new f
let o = { m() {} }; new o.m
let f = function*() {}; new f
new Math.max
class A { constructor(x) { this.x = x } }; new A(3)
class A { constructor(x) { this.x = x } }; A(3)
class A { constructor(x) { this.x = x } }; class B extends A {}; new B(3)
class A {}; class B extends A { constructor() { } }; new B
class A {}; class B extends A { constructor() { super(); super() } }; new B
class A {}; class B extends A { constructor() { return 1 } }; new B
class A {}; class B extends A { constructor() { return { y: 1 } } }; new B
class A {}; class B extends A { constructor() { let f = () => super(); f(); this.z = 1 } }; new B
class A { constructor() { this.t = new.target.name } }; class B extends A {}; [new A().t, new B().t, Reflect.construct(A, [], B).t]
class B extends null { constructor() { } }; new B
class B extends null { constructor() { super() } }; new B
class B extends undefined {}
class B extends (() => 1) {}
class A { static #p = 1; static has(o) { return #p in o } }; [A.has(A), A.has({})]
class A { static has(o) { return #p in o } #p }; A.has(1)
class A { #p = 1; get p() { return this.#p } set p(v) { this.#p = v } }; let a = new A; a.p = 5; a.p
class A { #p = 1; static get(o) { return o.#p } }; A.get({})
class A { #p = 1; static set(o) { o.#p = 1 } }; A.set({})
class A { #m() { return 1 } static set(o) { o.#m = 1 } }; A.set(new A)
class A { get #a() { return 1 } static set(o) { o.#a = 1 } }; A.set(new A)
class A { set #a(v) {} static get(o) { return o.#a } }; A.get(new A)
class A { #m() { return 1 } static call(o) { return o.#m() } }; [A.call(new A)]
class A { #m() { return 1 } static call(o) { return o.#m() } }; A.call({})
class A { constructor(o) { return o } }; class B extends A { #x = 1 }; let o = {}; new B(o); new B(o)
class A { static { this.x = 1 } static y = this.x + 1; static ["z" + 1] = 3 }; [A.x, A.y, A.z1]
class A { a = 1; ["b"] = this.a + 1; c; "d e" = 4; 5 = 6 }; new A
class A { static f() { return "A.f" } g() { return "g" } }; class B extends A { static f() { return super.f() + "!" } g() { return super.g() + super.none } }; [B.f(), new B().g()]
let o = { __proto__: { x: 1, f() { return this.y } }, y: 2, g() { super.x = 5; return [super.x, this.x, super.f()] } }; o.g()
class A { get x() { return this.v } set x(v) { this.v = v * 2 } }; class B extends A { get x() { return super.x + 1 } set x(v) { super.x = v } }; let b = new B; b.x = 4; [b.x, b.v]
class A extends Array { sum() { return this.reduce((a, b) => a + b, 0) } }; let a = A.from([1, 2, 3]); [a.sum(), a.map((x) => x * 2) instanceof A, a.length]
class E extends Error { constructor(m) { super(m); this.name = "E" } }; let e = new E("hi"); [e instanceof Error, String(e), e.stack.split("\n")[0]]
let C = class {}; let D = class Named { static n = Named.name }; [C.name, D.name, D.n]
let o = { ["a" + 1]: () => {}, b: function() {}, get c() { return 1 }, [Symbol("s")]: () => {} }; [o.a1.name, o.b.name, Object.getOwnPropertyDescriptor(o, "c").get.name, o[Object.getOwnPropertySymbols(o)[0]].name]
let { f = () => {}, g = class {} } = {}; [f.name, g.name]
function* g() { let x = yield 1; let y = yield x + 1; return x + y }; let i = g(); [i.next(), i.next(5), i.next(6), i.next()]
function* g() { try { yield 1; yield 2 } finally { yield 3 } }; let i = g(); [i.next(), i.return(9), i.next(), i.next()]
function* g() { try { yield 1 } catch (e) { yield e + 1 } }; let i = g(); [i.next(), i.throw(5), i.next()]
function* g() { yield* [1, 2]; let r = yield* h(); yield r }; function* h() { yield 3; return 4 }; [...g()]
function* g() { yield 1 }; let i = g(); i.next(); i.throw(new RangeError("x"))
function* g() { i.next() }; let i = g(); i.next()
function* g() { yield arguments.length; yield [...arguments] }; [...g(1, 2)]
let i = { [Symbol.iterator]() { return { next: () => ({ done: false, value: 1 }), return() { l.push("closed"); return {} } } } }; let l = []; for (let x of i) { l.push(x); break }; l
let i = { [Symbol.iterator]() { return { next: () => ({ done: false, value: 1 }), return() { throw 2 } } } }; for (let x of i) { throw 1 }
let i = { [Symbol.iterator]() { return { next: () => ({ done: false, value: 1 }), return() { return 5 } } } }; for (let x of i) { break }
let i = { [Symbol.iterator]() { return {} } }; let [x] = i
let i = { [Symbol.iterator]() { return 1 } }; for (let x of i);
let [a] = {}
let [a] = null
let { a } = null
let { a: { b } } = {}
let { [Symbol.iterator]: x } = undefined
let { a, ...r } = { a: 1, b: 2, [Symbol.for("c")]: 3, 4: 5 }; [a, r]
let [a, , b = 3, ...r] = [1, 2, undefined, 4, 5]; [a, b, r]
let a = 1, b = 2; [a, b] = [b, a]; [a, b]
let o = {}; [o.x, o["y"], ...o.z] = [1, 2, 3, 4]; o
for (var i = 0, l = []; i < 3; i++) l.push(() => i); l.map((f) => f())
let l = []; for (let i = 0; i < 3; i++) l.push(() => i); l.map((f) => f())
let l = []; for (const k in { a: 1, __proto__: { b: 2, a: 3 } }) l.push(k); l
let o = { a: 1, b: 2, c: 3 }, l = []; for (let k in o) { l.push(k); delete o.b }; l
let o = { a: 1 }, l = []; for (let k in o) { l.push(k); o.z = 1 }; l
let l = []; for (let k in "ab") l.push(k); for (let k in null) l.push(k); for (let k in 5) l.push(k); l
x; let x = 1
{ x; let x = 1 }
let f = () => x; f(); let x = 1
typeof y; let y
const c = 1; c = 2
const c = 1; c++
let c = 1; { c = 2; let d = c; c = d + 1 }; c
"use strict"; undeclared = 1
undeclared
typeof undeclared
var v = 1; { function v2() {} }; typeof v2
switch (3) { case 1: "a"; break; case 3: "b"; case 4: "c"; break; default: "d" }
let l = []; a: for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { if (j == 1) continue a; if (i == 2) break a; l.push([i, j]) }; l
let f = () => { try { return 1 } finally { return 2 } }; f()
let f = () => { for (;;) { try { return 1 } finally { break } } return 3 }; f()
let f = () => { try { throw 1 } catch { return 2 } finally { } }; f()
let l = []; try { try { throw 1 } finally { l.push("f") } } catch (e) { l.push(e) }; l
let f = (n) => n == 0 ? 0 : 1 + f(n - 1); f(1000)
let f = () => f(); try { f() } catch (e) { [e instanceof RangeError, e.message] }
let o = { valueOf() { return 1 }, toString() { return "s" } }; [o + 1, `${o}`, o * 2, o == 1, o == "s", o + "x"]
let o = { [Symbol.toPrimitive](h) { return h } }; [o + "", `${o}`, +o, o == "default"]
let o = { [Symbol.toPrimitive]: () => ({}) }; +o
Symbol() + ""
1n + 1
[1n + 2n, 5n / 2n, -5n % 3n, 2n ** 70n, 1n << 65n, 5n & 3n, ~5n, -(-3n), 3n > 2, 2n == 2, 2n === 2]
[1 + "a", "a" + 1, 1 + null, 1 + undefined, "3" * "4", 5 % -3, -5 % 3, -0 + -0, 7 / 0, 2 ** -1, 1 << 33, -1 >>> 0, -1 >> 5, ~~3.7, 5 & 3 | 8 ^ 1]
[0x7fffffff + 1, -0x80000000 - 1, 0x7fffffff * 2, -(-0x80000000), 0 * -1, 46341 * 46341, 1073741824 * 4]
[null == 0, null >= 0, undefined == null, NaN != NaN, "a" < "b", "10" < "9", 10 < "9", null < 1, [2] > 1, "b" > "a"]
[typeof null, typeof 1n, typeof Symbol(), typeof (() => 1), typeof undefined, typeof "", void 0]
[1 in [5, 6], "length" in [], "x" in { x: undefined }, 2 in [5, 6]]
"a" in "abc"
({}) instanceof 5
({}) instanceof {}
({}) instanceof (() => 1)
({ __proto__: Array.prototype }) instanceof Array
class A { static [Symbol.hasInstance](x) { return x === 1 } }; [1 instanceof A, 2 instanceof A]
let o = { a: 1, get b() { return this.a }, ["c"]: 3, __proto__: { d: 4 } }; ({ ...o, e: 5, ...null, ..."hi" })
let o = { set x(v) { this.y = v } }; let p = { __proto__: o, x: 1 }; [Object.keys(p), p.y]
let o = { __proto__: null }; [Object.getPrototypeOf(o), "toString" in o]
let o = { a: 1 }; o.a++; ++o.a; o.a += 5; o.a **= 2; o.b ??= 4; o.b &&= 5; o.c ||= 6; o
let l = []; let f = (x) => (l.push(x), { set v(y) { l.push(y) } }); f(1).v = (l.push(2), 3); l
let l = [], k = () => ({ toString() { l.push("key"); return "k" } }); let o = {}; o[k()] = (l.push("value"), 1); o[k()]++; [l, o]
let t = (s, ...v) => [s, s.raw, v, Object.isFrozen(s)]; t`a${1}\n${2}b`
let t = (s) => s, f = () => t`x`; f() === f()
with ({ a: 1 }) { a = 2; var w = a }; w
var a = 5; with ({ a: 1, [Symbol.unscopables]: { a: true } }) { a }
let o = { f() { return this === o } }; with (o) { f() }
eval("var e1 = 5; let e2 = 6; e1 + e2") + e1
(function() { eval("var q = 3"); return q })()
(function() { "use strict"; eval("var q = 3"); return typeof q })()
let x = 1; (0, eval)("typeof x")
new Function("a", "b", "return a + b")(1, 2)
let f = function fact(n) { return n < 2 ? 1 : n * fact(n - 1) }; f(10)
let f = function me() { me = 1; return typeof me }; f()
let f = function me() { "use strict"; me = 1 }; f()
delete Array.prototype.nothing
"use strict"; delete Object.freeze({ a: 1 }).a
"use strict"; Object.freeze({ a: 1 }).a = 2
"use strict"; ({ get a() { return 1 } }).a = 2
"use strict"; Object.preventExtensions({}).a = 2
"use strict"; "abc".length = 1
"use strict"; "abc"[0] = "x"
"use strict"; (5).x = 1
/a/g.test("a") && !/a/y.test("ba")
let g = (function*() { yield* { [Symbol.iterator]() { return { next(v) { return { done: v === 3, value: v } } } } } })(); [g.next(1), g.next(2), g.next(3)]
