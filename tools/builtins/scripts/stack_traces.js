var out = [];
function show(e) { out.push(e.stack.split("\n").filter(l => !/node:internal/.test(l)).join("\n")) }
function f() { throw new Error("one") }
try { f() } catch (e) { show(e) }
class A { constructor() { this.m() } m() { try { null.x } catch (e) { show(e) } } static s() { try { f() } catch (e) { show(e) } } get g() { try { f() } catch (e) { show(e) } } #p() { f() } q() { try { this.#p() } catch (e) { show(e) } } }
new A(); A.s(); new A().g; new A().q();
[1].forEach(function cb() { try { f() } catch (e) { show(e) } });
[2, 1].sort((a, b) => { try { f() } catch (e) { show(e) } return a - b });
let o = { a: { b() { try { f() } catch (e) { show(e) } } }, "x y"() { try { f() } catch (e) { show(e) } }, 3() { try { f() } catch (e) { show(e) } } };
o.a.b(); o["x y"](); o[3](); let z = o.a.b; z(); o.other = o.a.b; o.other();
try { eval("f()") } catch (e) { show(e) }
try { (0, eval)("\n f()") } catch (e) { show(e) }
try { new Function("a", "return f(a)")(1) } catch (e) { show(e) }
try { eval("function inner() { f() }; inner() //# sourceURL=my.js") } catch (e) { show(e) }
try { Reflect.construct(function K() { f() }, []) } catch (e) { show(e) }
try { new Proxy(f, {})() } catch (e) { show(e) }
try { "a".replace(/a/, () => f()) } catch (e) { show(e) }
try { JSON.parse("[1]", function r(k, v) { f() }) } catch (e) { show(e) }
try { Array.from([1], () => f()) } catch (e) { show(e) }
try { ({ [Symbol.toPrimitive]() { f() } }) + 1 } catch (e) { show(e) }
try { [...(function* gen() { f() })()] } catch (e) { show(e) }
let e1 = new RangeError("m", { cause: new Error("c") }); show(e1); e1.message = "changed"; show(e1);
try { f.call(1) } catch (e) { show(e) }
try { f.apply(1, []) } catch (e) { show(e) }
try { f.apply(1, { get length() { f() } }) } catch (e) { show(e) }
try { Reflect.apply(f, 1, []) } catch (e) { show(e) }
try { Reflect.apply(1, 1, []) } catch (e) { show(e) }
try { Reflect.construct(1, []) } catch (e) { show(e) }
try { f.call.call(1) } catch (e) { show(e) }
try { f.bind(1)() } catch (e) { show(e) }
try { new (f.bind(1))() } catch (e) { show(e) }
try { [1, 2].map.call([1], f) } catch (e) { show(e) }
try { Array.prototype.concat.call({ get length() { f() }, [Symbol.isConcatSpreadable]: true }) } catch (e) { show(e) }
try { "abc".at({ valueOf() { f() } }) } catch (e) { show(e) }
try { Object.defineProperty({}, "a", { get get() { f() } }) } catch (e) { show(e) }
try { new Map([[1, 2]]).forEach(f) } catch (e) { show(e) }
try { [3, 4].values().map(f).toArray() } catch (e) { show(e) }
try { new Proxy({}, { get: f }).x } catch (e) { show(e) }
try { new Proxy({}, { get: f })[Symbol.iterator] } catch (e) { show(e) }
try { `${{ toString: f }}` } catch (e) { show(e) }
try { [{ toString: f }].join() } catch (e) { show(e) }
try { [{ toString: f }].toString() } catch (e) { show(e) }
try { "x" in { get x() { } }; Object.assign({}, { get x() { f() } }) } catch (e) { show(e) }
try { 5 instanceof { [Symbol.hasInstance]: f } } catch (e) { show(e) }
try { new class extends f { }() } catch (e) { show(e) }
try { new class extends Array { constructor() { super(1); f() } }() } catch (e) { show(e) }
try { new class { x = f(); static y = 1 }() } catch (e) { show(e) }
try { (class { static x = f() }) } catch (e) { show(e) }
try { (class { static { f() } }) } catch (e) { show(e) }
try { undefinedThing } catch (e) { show(e) }
try { [].reduce((a) => a) } catch (e) { show(e) }
try { (function deep(n) { if (n == 0) throw new Error("deep"); deep(n - 1) })(20) } catch (e) { show(e) }
Error.stackTraceLimit = 2; try { (function deep(n) { if (n == 0) throw new Error("deep"); deep(n - 1) })(20) } catch (e) { show(e) } Error.stackTraceLimit = 10;
Error.stackTraceLimit = "x"; out.push("" + new Error("x").stack); Error.stackTraceLimit = 10;
Error.prepareStackTrace = (e, sites) => sites.filter(s => !/node:internal/.test(s.getFileName())).map(s => [s.getTypeName(), s.getFunctionName(), s.getMethodName(), s.getLineNumber(), s.getColumnNumber(), s.isToplevel(), s.isEval(), s.isNative(), s.isConstructor(), s.isAsync(), s.isPromiseAll(), s.getPromiseIndex(), s.getThis() === undefined, typeof s.getFunction(), typeof s.getPosition(), typeof s.getEnclosingLineNumber, s.getScriptNameOrSourceURL() === s.getFileName(), String(s.getEvalOrigin()).slice(0, 30), typeof s.getScriptHash(), s.toString()].join(",")).join("\n");
try { f() } catch (e) { out.push(e.stack) }
new (class Q { constructor() { out.push(new Error("q").stack) } })();
({ meth() { out.push(new Error("q").stack) } }).meth();
[1].map(function cb() { out.push(new Error("q").stack) });
eval("out.push(new Error('q').stack)");
(function strict() { "use strict"; out.push(new Error("q").stack) })();
Error.prepareStackTrace = undefined;
async function a1() { await null; f() } async function a2() { await a1() } async function a3() { try { await a2() } catch (e) { show(e) } }
async function b1(x) { await x; f() } async function b2() { try { await Promise.all([1, b1(2)]) } catch (e) { show(e) } } async function b3() { try { await Promise.any([b1(2)]) } catch (e) { show(e.errors[0]) } }
async function* ag() { await 1; f() } async function b4() { try { for await (let x of ag()) { } } catch (e) { show(e) } }
Promise.resolve().then(function t() { return a3() }).then(b2).then(b3).then(b4).then(() => Promise.reject(1).catch(function c() { try { f() } catch (e) { show(e) } })).finally(() => { globalThis.result = out.join("\n----\n") });
