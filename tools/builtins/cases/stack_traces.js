// Error.stack, captureStackTrace and prepareStackTrace. One program per line; its value is compared with Node.
let show = (e) => e.stack.split("\n").slice(0, 3).map((l) => l.replace(/\(?(<anonymous>|eval at|node:|evalmachine|file:).*/, "")); function f() { return new Error("m") }; show(f())
Error.prepareStackTrace = (e, s) => s.slice(0, 2).map((c) => [c.getFunctionName(), c.getLineNumber(), c.getColumnNumber(), c.isNative(), c.isToplevel(), c.isConstructor(), c.isEval()]); function f() { return new Error("m") }; let r = f().stack; delete Error.prepareStackTrace; r
Error.prepareStackTrace = (e, s) => [c = s[0]].map((c) => [c.getFunctionName(), c.getTypeName(), c.getMethodName(), c.isConstructor(), c.isToplevel()]); var c; class A { constructor() { this.s = new Error().stack } m() { return new Error().stack } static t() { return new Error().stack } get g() { return new Error().stack } }; let o = { n() { return new Error().stack } }; let r = [new A().s, new A().m(), A.t(), new A().g, o.n(), [1].map(() => new Error().stack)[0]]; delete Error.prepareStackTrace; r
Error.prepareStackTrace = (e, s) => s.map((c) => c.getFunctionName()).slice(0, 4); let r = [3].map(function cb() { return new Error().stack })[0]; delete Error.prepareStackTrace; r
Error.prepareStackTrace = (e, s) => s.length; let f = (n) => n ? f(n - 1) : new Error().stack; let r = [f(20)]; Error.stackTraceLimit = 3; r.push(f(20)); Error.stackTraceLimit = 0; r.push(f(20)); Error.stackTraceLimit = "x"; r.push(f(20)); Error.stackTraceLimit = 10; delete Error.prepareStackTrace; r
Error.prepareStackTrace = (e, s) => s.map((c) => c.getFunctionName()).slice(0, 2); function a() { return b() } function b() { let o = {}; Error.captureStackTrace(o, b); return o.stack }; let r = a(); delete Error.prepareStackTrace; r
let o = {}; Error.captureStackTrace(o); [Object.getOwnPropertyDescriptor(o, "stack").enumerable, typeof o.stack]
Error.captureStackTrace(1)
Error.captureStackTrace(Object.freeze({}))
let n = 0; Error.prepareStackTrace = (e, s) => ++n; let e = new Error("x"); let r = [n, e.stack, e.stack, n]; delete Error.prepareStackTrace; r
Error.prepareStackTrace = (e, s) => { throw 5 }; let r; try { r = new Error("x").stack } catch (e) { r = ["caught", e] }; delete Error.prepareStackTrace; r
let e = new Error("m"); e.message = "changed"; e.stack.split("\n")[0] //=> "Error: m"
let e = new Error("m"); e.stack = 5; e.stack
let e = new Error("a", { cause: 1 }); [Object.keys(e), e.cause, Reflect.ownKeys(e).sort()]
Error.prepareStackTrace = (e, s) => s.slice(0, 3).map((c) => [c.getFunctionName(), c.isAsync(), c.isPromiseAll()]); let r = []; let f = async () => { await 1; r.push(new Error().stack) }; let g = async () => { await f() }; g().then(() => { delete Error.prepareStackTrace }); r
let f = () => { null.x }; try { f() } catch (e) { e.stack.split("\n")[0] }
let o = { a: { b: null } }; try { o.a.b.c.d } catch (e) { e.message }
let o = { a: { b: 1 } }; try { o.a.b() } catch (e) { e.message }
let o = { a: [1] }; try { o.a[0](1) } catch (e) { e.message }
let o = { a: 1 }; try { new o.a.b(1) } catch (e) { e.message }
let f = () => 1; try { f()() } catch (e) { e.message }
try { [...1] } catch (e) { e.message }
try { Math.max(...1) } catch (e) { e.message }
try { new Map([1]) } catch (e) { e.message }
let u; try { ({ x: u.y }) } catch (e) { e.message }
let u; try { u.y = 1 } catch (e) { e.message }
let u; try { u[Symbol("s")] } catch (e) { e.message }
let u; try { let { p } = u } catch (e) { e.message }
let u; try { (({ p }) => p)(u) } catch (e) { e.message }
let u; try { (([p]) => p)(u) } catch (e) { e.message }
let k = "key", u; try { u[k] } catch (e) { e.message }
let k = "key", u; try { u[k]() } catch (e) { e.message }
let k = "key", u = {}; try { u[k]() } catch (e) { e.message }
let u = {}; try { u.a.b.c() } catch (e) { e.message }
try { (void 0)() } catch (e) { e.message }
try { (() => {}).x.y } catch (e) { e.message }
try { for (const x of { a: 1 }) ; } catch (e) { e.message }
try { for (const x of undefined) ; } catch (e) { e.message }
try { x = y + 1; let y } catch (e) { e.message }
try { JSON.parse("{a") } catch (e) { e.message }
try { decodeURI("%") } catch (e) { [e.name, e.message] }
try { new (class A { constructor() { this.b() } }) } catch (e) { e.message }
try { `${Symbol("x")}` } catch (e) { e.message }
try { Symbol("x") + 1 } catch (e) { e.message }
try { BigInt(1.5) } catch (e) { [e.name, e.message] }
try { [].reduce((a) => a) } catch (e) { e.message }
try { "a".repeat(-1) } catch (e) { [e.name, e.message] }
try { new Array(-1) } catch (e) { [e.name, e.message] }
try { (1.5).toString(1) } catch (e) { [e.name, e.message] }
try { Object.defineProperty(1, "a", {}) } catch (e) { e.message }
try { Object.defineProperty({}, "a", { get() {}, value: 1 }) } catch (e) { e.message }
try { null[Symbol.iterator] } catch (e) { e.message }
try { eval("let a; let a") } catch (e) { [e.name, e.message] }
try { eval("if (") } catch (e) { [e.name, e.message] }
