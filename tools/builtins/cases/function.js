// One program per line; its value is compared with Node.
Reflect.ownKeys(Function)
Reflect.ownKeys(Function.prototype)
Reflect.ownKeys(Function.prototype).map((k) => { let d = Object.getOwnPropertyDescriptor(Function.prototype, k); return typeof d.value === "function" ? d.value.name + d.value.length + d.writable + d.enumerable + d.configurable : k })
[Function.length, Function.name, Function.prototype.name, Function.prototype.length, typeof Function.prototype, Function.prototype()]
Object.getOwnPropertyDescriptor(Function.prototype, "caller").get === Object.getOwnPropertyDescriptor(Function.prototype, "arguments").set
Function.prototype.caller
Function.prototype.arguments
(function() { return this }).call(5) == 5
(function(a, b) { return [a, b] }).call(null, 1, 2)
Function.prototype.call.call(1)
Function.prototype.call.name + Function.prototype.call.length
Math.max.apply(null, [1, 2, 3])
Math.max.apply(null, null)
Math.max.apply(null)
Math.max.apply(null, 1)
Math.max.apply(null, "abc")
(function() { return arguments.length }).apply(null, { length: 4 })
(function() { return arguments.length }).apply(null, [1, , 3])
(function(a, b) { return b }).apply(null, [1, , 3])
(function() { return arguments.length }).apply(null, { length: -5 })
Function.prototype.apply.call(1, null, [])
(function() { return [].slice.call(arguments) }).apply(null, "x".split(""))
let f = function g(a, b, c) { return [this.x, a, b, c] }; let h = f.bind({ x: 1 }, 2); [h.name, h.length, h(3, 4), h.call({ x: 9 }, 5)]
let f = function(a) {}; [f.bind(null, 1, 2, 3).length, f.bind().bind().name]
Function.prototype.bind.call(1)
"prototype" in (function() {}).bind()
Reflect.ownKeys((function() {}).bind())
let f = function() {}; Object.defineProperty(f, "length", { value: Infinity }); f.bind(null, 1).length
let f = function() {}; Object.defineProperty(f, "length", { value: -Infinity }); f.bind(null, 1).length
let f = function() {}; Object.defineProperty(f, "length", { value: 2.7 }); f.bind(null, 1).length
let f = function() {}; Object.defineProperty(f, "length", { value: "5" }); f.bind(null, 1).length
let f = function() {}; Object.defineProperty(f, "name", { value: 5 }); f.bind().name
let f = function() {}; Object.defineProperty(f, "name", { value: "z" }); f.bind().name
let f = function() {}; delete f.length; f.bind().length
let F = function(a, b) { this.s = a + b }; let G = F.bind(null, 1); let o = new G(5); [o.s, o instanceof F, o instanceof G]
let f = Math.max.bind(null, 5); [f(1), f(9), f.name]
Object.getPrototypeOf(Object.setPrototypeOf(function() {}, null).bind) === 1
let f = Object.setPrototypeOf(function() {}, Array.prototype); Object.getPrototypeOf(Function.prototype.bind.call(f)) === Array.prototype
let r; try { new ((() => 1).bind())() } catch (e) { r = e.name } r
Function.prototype.toString.call(1)
Function.prototype.toString.call({})
Function.prototype.toString.call(new Proxy(function() {}, {}))
Function.prototype.toString.call(new Proxy({}, {}))
[Math.max.toString(), (function() {}).bind().toString(), Function.prototype.toString()]
Object.getOwnPropertyDescriptor(Map.prototype, "size").get.toString()
Array.prototype[Symbol.iterator].toString() + RegExp.prototype[Symbol.match].toString()
[] instanceof Array
Function.prototype[Symbol.hasInstance].call(Array, [])
Function.prototype[Symbol.hasInstance].call(1, [])
Function.prototype[Symbol.hasInstance].call(Array, 1)
let F = function() {}; F.prototype = 1; ({}) instanceof F
let F = function() {}; F.prototype = 1; 5 instanceof F
({}) instanceof Object.create(null)
({}) instanceof { [Symbol.hasInstance]: () => 1 }
({}) instanceof { [Symbol.hasInstance]: 5 }
Object.getOwnPropertyDescriptor(Function.prototype, Symbol.hasInstance).writable
let F = function() {}; new F() instanceof F.bind()
Object.getOwnPropertyDescriptor(function f(a, b) {}, "length")
Object.getOwnPropertyDescriptor(function f(a, b) {}, "name")
Object.getOwnPropertyDescriptor(function f(a, b) {}, "prototype")
let f = function() {}; f.prototype = 5; [f.prototype, Object.getPrototypeOf(new f()) === Object.prototype]
let f = function() {}; Object.keys(f)
new ((() => 1).bind())()
new Function("a", "b", "return a + b")(1, 2)
new Function("a,b", "c = 3", "return a + b + c")(1, 2)
new Function("a", "b", "return a + b").toString()
[Function().name, Function("x").length, new Function("...r", "").length]
new Function("a b", "")
new Function("", "}, function() {")
new Function("/*", "*/) {")
Object.getPrototypeOf(function* () {}).constructor("yield 1; yield 2")().next()
Object.getPrototypeOf(async function() {}).constructor("return 1").toString()
(function f(a, b = 1, ...c) { /* x */ }).toString()
(class A { static m() { } }).toString() + (class { m(a) { } }).prototype.m.toString() + ({ get x() { return 1 } }).__lookupGetter__("x").toString()
class A { constructor() { } }; A()
(function() { return typeof this }).call(1) + (function() { "use strict"; return typeof this }).call(1)
function f(a) { arguments[0] = 5; return a }; f(1)
function f(a) { "use strict"; arguments[0] = 5; return a }; f(1)
function f(a, b) { return [arguments.length, Object.prototype.toString.call(arguments), [...arguments], Reflect.ownKeys(arguments)] }; f(1, 2, 3)
function f() { "use strict"; return arguments.callee }; f()
function f() { return arguments.callee === f }; f()
function f() { return f.caller }; f()
function f() { return f.arguments }; f()
let r = []; for (let n of [65525, 65527, 70000]) { try { r.push(Function.prototype.bind.apply(function () { return arguments.length }, Array(n + 1).fill(null))()) } catch (e) { r.push(e.name + e.message) } } r
let a = Object.freeze({}), r = []; for (let s of ['class C {[a.b = 1]() {}}', 'class C {[(eval("0"), a.b = 1)]() {}}', 'class C extends (a.c = null) {}', 'class C { static x = a.b = 1 }', 'class C { static { a.b = 1 } }']) { try { eval(s); r.push("no") } catch (e) { r.push(e.message) } } r
function Foo() {} delete Foo.name; Object.setPrototypeOf(Foo, (function bar() {}).bind()); let o = new Foo; o.self = o; try { JSON.stringify(o) } catch (e) { e.message } //= "Converting circular structure to JSON\u000a    --> starting at object with constructor 'Foo'\u000a    --- property 'self' closes the circle"
