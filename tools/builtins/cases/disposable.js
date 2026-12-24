// One program per line; its value is compared with Node.
[DisposableStack.length, DisposableStack.name, AsyncDisposableStack.length, AsyncDisposableStack.name]
Reflect.ownKeys(DisposableStack.prototype)
Reflect.ownKeys(AsyncDisposableStack.prototype)
DisposableStack.prototype.dispose === DisposableStack.prototype[Symbol.dispose]
AsyncDisposableStack.prototype.disposeAsync === AsyncDisposableStack.prototype[Symbol.asyncDispose]
[Object.prototype.toString.call(new DisposableStack()), Object.prototype.toString.call(new AsyncDisposableStack())]
["use", "adopt", "defer", "move", "dispose"].map(n => DisposableStack.prototype[n].length)
["use", "adopt", "defer", "move", "disposeAsync"].map(n => AsyncDisposableStack.prototype[n].length)
Object.getOwnPropertyDescriptor(DisposableStack.prototype, "disposed").set
Object.getOwnPropertyDescriptor(DisposableStack.prototype, "disposed").get.name
DisposableStack()
AsyncDisposableStack()
let log = []; let s = new DisposableStack(); s.defer(() => log.push("a")); s.defer(() => log.push("b")); s.adopt(5, v => log.push(v)); s.use({ [Symbol.dispose]() { log.push("c") } }); log.push(s.disposed); log.push(s.dispose()); log.push(s.disposed, s.dispose()); log
let s = new DisposableStack(); [s.use(null), s.use(undefined), s.defer(() => 1), s.adopt(3, () => 1)]
let s = new DisposableStack(); let o = { [Symbol.dispose]() {} }; s.use(o) === o
new DisposableStack().use(1)
new DisposableStack().use({})
new DisposableStack().use({ [Symbol.dispose]: 1 })
new DisposableStack().adopt(1)
new DisposableStack().adopt(1, {})
new DisposableStack().defer()
new DisposableStack().defer(1)
let s = new DisposableStack(); s.dispose(); s.use(null)
let s = new DisposableStack(); s.dispose(); s.adopt(1, 1)
let s = new DisposableStack(); s.dispose(); s.defer(1)
let s = new DisposableStack(); s.dispose(); s.move()
DisposableStack.prototype.use.call({}, 1)
DisposableStack.prototype.use.call(new AsyncDisposableStack(), 1)
DisposableStack.prototype.dispose.call(1)
DisposableStack.prototype.move.call({})
DisposableStack.prototype.adopt.call({})
DisposableStack.prototype.defer.call({})
Object.getOwnPropertyDescriptor(DisposableStack.prototype, "disposed").get.call({})
Object.getOwnPropertyDescriptor(AsyncDisposableStack.prototype, "disposed").get.call({})
let log = []; let s = new DisposableStack(); s.defer(() => log.push(1)); let t = s.move(); log.push(s.disposed, t.disposed, t instanceof DisposableStack); s.dispose(); t.dispose(); log.push(t.disposed); log
let s = new DisposableStack(); s.defer(() => { throw new RangeError("a") }); s.dispose()
let s = new DisposableStack(); s.defer(() => { throw 1 }); s.defer(() => { throw 2 }); s.defer(() => { throw 3 }); let r; try { s.dispose() } catch (e) { r = [e instanceof SuppressedError, e.message, e.error, e.suppressed.error, e.suppressed.suppressed, Object.getOwnPropertyNames(e).filter(n => n !== "stack")] } r
let s = new DisposableStack(); let log = []; s.defer(() => log.push("x")); s.defer(() => { throw 1 }); s.defer(() => log.push("y")); try { s.dispose() } catch (e) { log.push(e) } log.push(s.disposed); log
let s = new DisposableStack(); let log = []; s.defer(() => { log.push(s.disposed); s.dispose(); try { s.defer(() => 1) } catch (e) { log.push(e.name) } }); s.dispose(); log
let log = []; let o = { get [Symbol.dispose]() { log.push("get"); return function () { log.push(this === o, arguments.length) } } }; let s = new DisposableStack(); s.use(o); log.push("used"); s.dispose(); log
let log = []; let s = new DisposableStack(); s.adopt("v", function (...a) { log.push(this === undefined || this === globalThis, a) }); s.dispose(); log
let r = Reflect.construct(DisposableStack, [], Array); [Object.getPrototypeOf(r) === Array.prototype, DisposableStack.prototype.dispose.call(r)]
let log = []; let it = { __proto__: Object.getPrototypeOf(Object.getPrototypeOf([][Symbol.iterator]())), return() { log.push("return"); return 5 } }; log.push(it[Symbol.dispose]()); log
[][Symbol.iterator]()[Symbol.dispose]()
Object.getPrototypeOf(Object.getPrototypeOf([][Symbol.iterator]()))[Symbol.dispose].name
let log = []; let s = new AsyncDisposableStack(); s.defer(() => { log.push("a") }); s.defer(() => { log.push("b") }); let p = s.disposeAsync(); log.push(p instanceof Promise, s.disposed); p.then(v => log.push(v)); log
let log = []; let s = new AsyncDisposableStack(); s.use({ [Symbol.asyncDispose]() { log.push("async"); return Promise.resolve(5) }, [Symbol.dispose]() { log.push("sync") } }); s.use({ [Symbol.dispose]() { log.push("only sync") } }); s.adopt(1, v => { log.push(v) }); s.disposeAsync().then(v => log.push(v)); log
let s = new AsyncDisposableStack(); [s.use(null), s.use(undefined), s.defer(() => 1), s.adopt(3, () => 1)]
new AsyncDisposableStack().use(1)
new AsyncDisposableStack().use({})
new AsyncDisposableStack().use({ [Symbol.asyncDispose]: 1 })
new AsyncDisposableStack().use({ [Symbol.asyncDispose]: null, [Symbol.dispose]: 1 })
new AsyncDisposableStack().adopt(1)
new AsyncDisposableStack().defer(1)
let s = new AsyncDisposableStack(); s.disposeAsync(); s.use(null)
let s = new AsyncDisposableStack(); s.disposeAsync(); s.move()
let log = []; AsyncDisposableStack.prototype.disposeAsync.call({}).catch(e => log.push(e.name + e.message)); log
AsyncDisposableStack.prototype.move.call({})
let log = []; let s = new AsyncDisposableStack(); s.defer(() => { throw 1 }); s.defer(() => Promise.reject(2)); s.disposeAsync().catch(e => log.push(e instanceof SuppressedError, e.error, e.suppressed)); log
let log = []; let s = new AsyncDisposableStack(); s.defer(() => { throw 1 }); s.disposeAsync().catch(e => log.push(e)); log
let log = []; let s = new AsyncDisposableStack(); s.use(null); s.use(undefined); let n = 0; s.disposeAsync().then(() => log.push("done")); Promise.resolve().then(() => log.push(1)).then(() => log.push(2)).then(() => log.push(3)).then(() => log.push(4)); log
let log = []; let s = new AsyncDisposableStack(); s.disposeAsync().then(() => log.push("done")); Promise.resolve().then(() => log.push(1)).then(() => log.push(2)); log
let log = []; let s = new AsyncDisposableStack(); s.defer(() => log.push("a")); s.use(null); s.defer(() => log.push("b")); s.disposeAsync().then(() => log.push("done")); Promise.resolve().then(() => log.push(1)).then(() => log.push(2)).then(() => log.push(3)).then(() => log.push(4)).then(() => log.push(5)); log
let log = []; let s = new AsyncDisposableStack(); s.use({ [Symbol.dispose]() { log.push("sync"); return new Promise(() => 1) } }); s.disposeAsync().then(() => log.push("done")); log
let log = []; let s = new AsyncDisposableStack(); s.use({ [Symbol.dispose]() { throw 7 } }); s.disposeAsync().catch(e => log.push(e)); log
let log = []; let s = new AsyncDisposableStack(); s.defer(() => log.push(1)); let t = s.move(); s.disposeAsync().then(() => { log.push("s"); t.disposeAsync().then(() => log.push("t")) }); log
let log = []; let s = new AsyncDisposableStack(); s.defer(() => ({ get then() { throw 4 } })); s.disposeAsync().catch(e => log.push(e)); log
let log = []; let s = new AsyncDisposableStack(); s.defer(() => { let p = Promise.resolve(); Object.defineProperty(p, "constructor", { get() { throw 6 } }); return p }); s.disposeAsync().catch(e => log.push(e)); log
