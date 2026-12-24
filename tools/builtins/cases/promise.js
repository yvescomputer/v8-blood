// One program per line; its value is compared with Node.
Object.getOwnPropertyNames(Promise)
Reflect.ownKeys(Promise.prototype)
Object.getOwnPropertyNames(Promise).filter(n => typeof Promise[n] === "function").map(n => Promise[n].length)
[Promise.length, Promise.prototype.then.length, Promise.prototype.catch.length, Promise.prototype.finally.length]
Promise()
new Promise()
new Promise(1)
new Promise({})
Promise.call({}, () => 1)
let log = []; new Promise((a, b) => { log.push(a.length, a.name, b.length, typeof b) }); log
let log = []; new Promise(r => { r(1); r(2) }).then(v => log.push(v)); log
let log = []; new Promise(() => { throw 5 }).catch(v => log.push(v)); log
let log = []; new Promise(r => { r(1); throw 5 }).then(v => log.push(v)); log
let log = []; let p = new Promise(r => { log.push(0); Promise.resolve().then(() => r(p)) }); p.catch(e => log.push(e.name, e.message)); log
let log = []; Promise.resolve(1).then(2).then(v => log.push(v)); Promise.reject(3).then(1, 2).catch(v => log.push(v)); log
let log = []; Promise.resolve(1).finally(() => 5).then(v => log.push(v)); Promise.reject(2).finally(() => 5).catch(v => log.push(v)); Promise.resolve(1).finally(() => { throw 3 }).catch(v => log.push(v)); Promise.resolve(1).finally(() => Promise.reject(4)).catch(v => log.push(v)); Promise.resolve(6).finally(7).then(v => log.push(v)); log
let log = []; Promise.resolve({ then(r) { log.push("then"); r("x") } }).then(v => log.push(v)); log.push("sync"); log
let log = []; Promise.resolve({ get then() { throw 8 } }).catch(v => log.push(v)); log
let log = []; Promise.resolve({ then(a, b) { a(1); b(2); throw 3 } }).then(v => log.push(v)); log
let log = []; Promise.resolve({ then(a, b) { throw 3 } }).catch(v => log.push(v)); log
let p = Promise.resolve(1); [Promise.resolve(p) === p, Promise.resolve.call(function (f) { f(() => 1, () => 1) }, p) === p]
Promise.resolve.call(1, 1)
Promise.reject.call(undefined, 1)
Promise.resolve.call({}, 1)
Promise.resolve.call(function () {}, 1)
Promise.resolve.call(function (f) { f(1, 2) }, 1)
Promise.resolve.call(function (f) { f(() => 1, () => 1); f(() => 1, () => 1) }, 1)
let log = []; Promise.all([1, Promise.resolve(2), { then(r) { r(3) } }]).then(v => log.push(v)); log
let log = []; Promise.all([]).then(v => log.push(v)); log
let log = []; Promise.all([1, Promise.reject(2), Promise.reject(3)]).catch(v => log.push(v)); log
let log = []; Promise.all(5).catch(e => log.push(e.name, e.message)); Promise.all().catch(e => log.push(e.name, e.message)); log
let log = []; Promise.all({ [Symbol.iterator]: 1 }).catch(e => log.push(e.name, e.message)); log
let log = []; Promise.allSettled([1, Promise.reject(2)]).then(v => log.push(v)); log
let log = []; Promise.any([Promise.reject(1), Promise.reject(2)]).catch(e => log.push(e.name, e.message, e.errors, Object.getOwnPropertyNames(e).filter(n => n !== "stack"))); log
let log = []; Promise.any([]).catch(e => log.push(e.name, e.message, e.errors)); Promise.any([Promise.reject(1), 2]).then(v => log.push(v)); log
let log = []; Promise.race([new Promise(() => 1), Promise.resolve(2), 3]).then(v => log.push(v)); Promise.race([Promise.reject(4), 1]).catch(v => log.push(v)); log
let log = []; let it = { [Symbol.iterator]() { return { next() { return { done: false, value: 1 } }, return() { log.push("return"); return {} } } } }; let r = Promise.resolve; Promise.resolve = () => { throw 9 }; Promise.all(it).catch(e => log.push(e)); Promise.resolve = r; log
let log = []; let it = { [Symbol.iterator]() { return { next() { throw 3 }, return() { log.push("return") } } } }; Promise.all(it).catch(e => log.push(e)); log
let log = []; let r = Promise.resolve; Promise.resolve = 5; Promise.all([1]).catch(e => log.push(e.message)); Promise.resolve = r; log
let w = Promise.withResolvers(); let log = []; w.promise.then(v => log.push(v)); w.resolve(7); log.push(Object.keys(w)); log
Promise.withResolvers.call(1)
let log = []; Promise.try((a, b) => a + b, 1, 2).then(v => log.push(v)); Promise.try(() => { throw 4 }).catch(v => log.push(v)); Promise.try(1).catch(e => log.push(e.message)); log
Promise.try.call(1, () => 1)
let log = []; Promise.resolve().then(() => log.push(1)).then(() => log.push(2)); Promise.resolve().then(() => log.push("a")).then(() => log.push("b")); log
let log = []; Promise.resolve().then(() => { log.push(1); return Promise.resolve() }).then(() => log.push("late")); Promise.resolve().then(() => log.push(2)).then(() => log.push(3)).then(() => log.push(4)).then(() => log.push(5)); log
Promise.prototype.then.call({})
Promise.prototype.then.call(1, 2)
Promise.prototype.catch.call({ then(a, b) { return [a, b] } }, 3)
Promise.prototype.catch.call({})
Promise.prototype.finally.call(1)
Promise.prototype.finally.call({ then(a, b) { return [typeof a, typeof b, a.length, b.length] } }, () => 1)
Promise.prototype.finally.call({ then(a, b) { return [a, b] } }, 4)
let log = []; let p = Promise.resolve(1); p.constructor = { [Symbol.species]: function (f) { log.push("species"); f(v => log.push(v), v => log.push(v)) } }; p.then(v => v + 1); log
let p = Promise.resolve(1); p.constructor = 1; p.then()
let p = Promise.resolve(1); p.constructor = { [Symbol.species]: 1 }; p.then()
let p = Promise.resolve(1); p.constructor = { [Symbol.species]: null }; p.then() instanceof Promise
let log = []; let t = { then(r) { log.push("called"); r() } }; Promise.resolve().then(() => t).then(() => log.push("end")); Promise.resolve().then(() => log.push(1)).then(() => log.push(2)).then(() => log.push(3)); log
Object.prototype.toString.call(Promise.resolve())
Promise[Symbol.species] === Promise
let log = []; Promise.all.call(function (f) { f(v => log.push("resolved", v), v => log.push("rejected", v)) }, []); log
let log = []; let C = function (f) { f(v => log.push(v), v => log.push("rejected", v.message)) }; C.resolve = v => ({ then(a) { a(v * 2); a(v * 3) } }); Promise.all.call(C, [1, 2]); log
let log = []; let C = function (f) { f(v => log.push(v), v => log.push(v.message)) }; Promise.all.call(C, [1]); log
