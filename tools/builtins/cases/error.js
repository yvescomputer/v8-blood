// One program per line; its value is compared with Node.
Reflect.ownKeys(Error) //= ["length", "name", "prototype", "captureStackTrace", "isError", "stackTraceLimit"]
Reflect.ownKeys(Error.prototype)
Reflect.ownKeys(TypeError)
Reflect.ownKeys(TypeError.prototype)
[Error.length, TypeError.length, AggregateError.length, Error.name, RangeError.name, URIError.prototype.name, EvalError.prototype.message, SyntaxError.prototype.constructor === SyntaxError]
[Object.getPrototypeOf(TypeError) === Error, Object.getPrototypeOf(TypeError.prototype) === Error.prototype, Object.getPrototypeOf(AggregateError) === Error]
Reflect.ownKeys(new Error("a"))
Reflect.ownKeys(new Error())
Reflect.ownKeys(new Error("a", { cause: 1 }))
Reflect.ownKeys(new Error("a", {}))
Reflect.ownKeys(new Error(undefined, { cause: undefined }))
Object.getOwnPropertyDescriptor(new Error("a"), "message")
Object.getOwnPropertyDescriptor(new Error("a", { cause: 5 }), "cause")
new Error("a", 5).cause
new Error("a", Object.create({ cause: 7 })).cause
Error("x") instanceof Error
Error("x").message + TypeError("y").message
new Error(5).message === "5"
new Error(Symbol())
new Error({ toString() { return "obj" } }).message
Object.prototype.toString.call(new TypeError)
new TypeError("a").toString()
Error.prototype.toString.call({ name: "N", message: "M" })
Error.prototype.toString.call({ name: "", message: "M" })
Error.prototype.toString.call({ name: "N", message: "" })
Error.prototype.toString.call({})
Error.prototype.toString.call({ message: 5, name: null })
Error.prototype.toString.call(5)
Error.prototype.toString.call(undefined)
Error.prototype.toString.length
let e = new AggregateError([1, 2], "m", { cause: 3 }); [Reflect.ownKeys(e), e.errors, e.cause, String(e)]
new AggregateError()
new AggregateError(5)
AggregateError([]).errors
Object.getOwnPropertyDescriptor(new AggregateError([1]), "errors")
AggregateError.prototype.name
let e = new SuppressedError(1, 2, "m"); [Reflect.ownKeys(e), e.error, e.suppressed, String(e)]
Reflect.ownKeys(new SuppressedError())
[SuppressedError.length, SuppressedError.prototype.name, Object.getPrototypeOf(SuppressedError) === Error]
[Error.isError(new Error), Error.isError({}), Error.isError(5), Error.isError(new RangeError), Error.isError(Object.create(Error.prototype)), Error.isError()]
Object.getOwnPropertyDescriptor(Error, "stackTraceLimit")
Object.getOwnPropertyDescriptor(Error, "captureStackTrace")
Error.captureStackTrace.length
Error.captureStackTrace(5)
Error.captureStackTrace({})
let o = {}; Error.captureStackTrace(o); let d = Object.getOwnPropertyDescriptor(o, "stack"); [typeof d.get, typeof d.set, d.enumerable, d.configurable, d.get.name, d.get.length, d.set.length] //= ["function", "function", false, true, "", 0, 1]
Error.captureStackTrace(Object.freeze({}))
let d = Object.getOwnPropertyDescriptor(new Error, "stack"); [typeof d.get, typeof d.set, d.enumerable, d.configurable]
new Error("abc").stack.split("\n")[0]
new TypeError("a\nb").stack.split("\n").slice(0, 2)
let e = new Error("abc"); e.message = "changed"; e.stack.split("\n")[0] //= "Error: abc"
let e = new Error("abc"); e.stack = 5; [e.stack, Reflect.ownKeys(e)]
let e = new Error("abc"); delete e.stack; [e.stack, "stack" in e]
let o = { name: "Q", message: "z" }; Error.captureStackTrace(o); o.stack.split("\n")[0]
Object.getOwnPropertyDescriptor(new Error, "stack").get.call({})
Object.getOwnPropertyDescriptor(new Error, "stack").get.call(5)
Object.create(new Error("up")).stack //= undefined
let F = function() {}; F.prototype = Object.create(Error.prototype); F.prototype.name = "F"; Reflect.construct(Error, ["m"], F).stack.split("\n")[0]
let l = Error.stackTraceLimit; Error.stackTraceLimit = 0; let s = new Error("q").stack; Error.stackTraceLimit = l; s
let l = Error.stackTraceLimit; Error.stackTraceLimit = "x"; let e = new Error("q"); Error.stackTraceLimit = l; [e.stack, Reflect.ownKeys(e)]
let r; try { null.x } catch (e) { r = [e.constructor === TypeError, Reflect.ownKeys(e), Object.getOwnPropertyDescriptor(e, "message").enumerable] } r
class E extends Error { constructor(m) { super(m); this.name = "E" } }; let e = new E("q"); [String(e), e instanceof E, e.stack.split("\n")[0], Reflect.ownKeys(e)]
null.x
undefined.foo.bar
let a = {}; a.b.c()
let a = {}; a.b()
let a = 5; a()
let o = { f: 1 }; o.f()
let [x] = 5
let { x } = null
for (let x of 5) { }
[...{}]
new 5
x; let x = 1
const c = 1; c = 2
"use strict"; undefinedVariable = 1
"use strict"; Object.freeze({ a: 1 }).a = 2
"use strict"; delete Object.freeze({ a: 1 }).a
"use strict"; ({ get a() { return 1 } }).a = 2
"use strict"; "abc".length = 1
"use strict"; (5).foo = 1
1 in 5
({}) instanceof 5
Symbol() + 1
1n + 1
BigInt(1.5)
class A { #p; static t(o) { return o.#p } }; A.t({})
class A { constructor() { this.x } }; class B extends A { constructor() { this.x } }; new B()
function f() { f() }; f()
"a".repeat(-1)
new Array(-5)
(1).toFixed(200)
decodeURI("%")
eval("var a b")
eval("let q; let q")
JSON.parse("{a")
Error.prepareStackTrace = (e, s) => [String(e), s.length > 0, typeof s[0].getLineNumber(), s[0].getFunctionName(), s[0].isNative(), s[0].isToplevel()]; function f() { return new Error("z").stack }; let r = f(); Error.prepareStackTrace = undefined; r
function f() { let o = {}; Error.captureStackTrace(o, f); return o.stack }; function g() { return f() }; [f().includes("at f ("), g().includes("at f ("), g().includes("at g (")]
let o = {}; Error.captureStackTrace(o); o.stack.split("\n")[0]
let a = "a"; try { while (true) a += a } catch (e) { var m = [e.message] } try { a in a } catch (e) { m.push(e.name, e.message) } m
