// One program per line; its value is compared with Node.
WeakRef({})
new WeakRef()
new WeakRef(1)
new WeakRef(Symbol.for("x"))
let s = Symbol("s"); new WeakRef(s).deref() === s
let o = {}; let w = new WeakRef(o); [w.deref() === o, w instanceof WeakRef, Object.prototype.toString.call(w), WeakRef.length, WeakRef.prototype.deref.length]
new WeakRef(Symbol.iterator).deref()
Object.getOwnPropertyNames(WeakRef.prototype)
Object.getOwnPropertyNames(FinalizationRegistry.prototype)
[FinalizationRegistry.length, FinalizationRegistry.prototype.register.length, FinalizationRegistry.prototype.unregister.length]
WeakRef.prototype.deref.call({})
WeakRef.prototype.deref.call(undefined)
FinalizationRegistry(() => 1)
new FinalizationRegistry()
new FinalizationRegistry({})
Object.prototype.toString.call(new FinalizationRegistry(() => 1))
let r = new FinalizationRegistry(() => 1); r.register(1, 1)
let r = new FinalizationRegistry(() => 1); r.register()
let r = new FinalizationRegistry(() => 1); let o = {}; r.register(o, o)
let r = new FinalizationRegistry(() => 1); let o = {}; r.register(o, 1, 1)
let r = new FinalizationRegistry(() => 1); let o = {}; r.register(o, 1, Symbol.for("x"))
let r = new FinalizationRegistry(() => 1); let o = {}; [r.register(o, 1, o), r.unregister(o), r.unregister(o)]
let r = new FinalizationRegistry(() => 1); let o = {}; let t = {}; [r.register(o, 1, t), r.register(o, 2, t), r.register(t, 1), r.unregister({}), r.unregister(t), r.unregister(t)]
let r = new FinalizationRegistry(() => 1); let s = Symbol(); [r.register(s, 1, s), r.unregister(s), r.unregister(s)]
let r = new FinalizationRegistry(() => 1); r.unregister()
let r = new FinalizationRegistry(() => 1); r.unregister(1)
let r = new FinalizationRegistry(() => 1); r.unregister(Symbol.for("a"))
FinalizationRegistry.prototype.register.call({}, {}, 1)
FinalizationRegistry.prototype.unregister.call(new WeakRef({}), {})
let w = Reflect.construct(WeakRef, [{}], Array); [Object.getPrototypeOf(w) === Array.prototype]
let log = []; try { Reflect.construct(WeakRef, [1], new Proxy(Array, { get: (t, k) => { log.push(String(k)); return t[k] } })) } catch (e) { log.push(e.message) } log
