// Every object that scripts reach from the global object: its keys in order with attributes, names, lengths and prototypes.
// Left out: what this Node has and the engine has not (Intl, Temporal, WebAssembly), and what the pinned V8 has and this Node has not.
{
let G = globalThis, seen = new Map(), lines = [], queue = [], skip = new Set(["print", "$262", "assert", "Test262Error", "$DONOTEVALUATE", "process", "result", "SuppressedError", "DisposableStack", "AsyncDisposableStack", "Intl", "Temporal", "WebAssembly"]);
let newer = new Set(["G.Math.sumPrecise", "G.Iterator.zip", "G.Iterator.zipKeyed", "G.Iterator.prototype.join", "G.Iterator.prototype.includes", "G.Date.prototype.toTemporalInstant", "G.console.createTask"]);
let str = String, isF = (f) => typeof f === "function";
function key(k) { return typeof k === "symbol" ? "@@" + (k.description || "").replace("Symbol.", "") : k }
function add(v, path) { if ((typeof v !== "object" || v === null) && !isF(v)) return typeof v === "string" ? JSON.stringify(v) : typeof v === "symbol" ? v.toString() : Object.is(v, -0) ? "-0" : typeof v + ":" + str(v); if (!seen.has(v)) { seen.set(v, path); queue.push([v, path]) } return "<" + seen.get(v) + ">" }
add(G, "G");
let extra = { GeneratorFunction: Object.getPrototypeOf(function* () { }), AsyncFunction: Object.getPrototypeOf(async function () { }), AsyncGeneratorFunction: Object.getPrototypeOf(async function* () { }), ArrayIterator: [][Symbol.iterator](), MapIterator: new Map().keys(), SetIterator: new Set().keys(), StringIterator: ""[Symbol.iterator](), RegExpStringIterator: "a".matchAll(/a/g), IteratorHelper: [].values().map(() => 1), WrapForValid: Iterator.from({ next() { } }), arrow: () => 1, method: { m() { } }.m, sloppy: function s(a, b = 1) { }, strict: function t() { "use strict" }, cls: class Q { static a = 1; b() { } }, args: (function () { return arguments })(1), sargs: (function () { "use strict"; return arguments })(1), bound: (function b1(a, b) { }).bind(null, 1), err: Object.getOwnPropertyNames(new Error("x")), re: /a/, prom: Promise.resolve(1), concat: Iterator.concat && Iterator.concat([]), tmpl: ((s) => s)`a${1}b`, gen: (function* g() { })(), agen: (async function* g() { })() };
for (let k in extra) add(extra[k], "$" + k);
while (queue.length) {
  let [o, path] = queue.shift(), all = lines; lines = [];
  lines.push(path + " " + typeof o + " " + Object.prototype.toString.call(o) + (Object.isExtensible(o) ? "" : " fixed") + " proto=" + add(Object.getPrototypeOf(o), path + ".__proto__"));
  if (isF(o)) { let c = "-"; try { Reflect.construct(Object, [], o); c = "new" } catch (e) { } lines.push(c + " " + Function.prototype.toString.call(o).slice(0, 80)) }
  for (let k of Reflect.ownKeys(o)) { if (o === G && skip.has(k)) continue; let d = Reflect.getOwnPropertyDescriptor(o, k), p = path + "." + key(k); if (newer.has(p)) continue; lines.push(key(k) + " " + (d.writable ? "w" : "-") + (d.enumerable ? "e" : "-") + (d.configurable ? "c" : "-") + " " + ("value" in d ? (p == "G.Error.stackTraceLimit" ? "" : add(d.value, p)) : "get " + add(d.get, p + ".get") + " set " + add(d.set, p + ".set"))) }
  all.push(lines.join(" | ").replaceAll("<" + path, "<~")); lines = all;
}
globalThis.result = lines.join("\n");
}
