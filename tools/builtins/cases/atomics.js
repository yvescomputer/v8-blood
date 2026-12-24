// One program per line; its value is compared with Node.
Object.getOwnPropertyNames(Atomics)
Object.getOwnPropertyNames(Atomics).filter(n => typeof Atomics[n] === "function").map(n => Atomics[n].length)
Object.prototype.toString.call(Atomics)
let a = new Int32Array(4); [Atomics.add(a, 0, 5), Atomics.add(a, 0, 3), Atomics.sub(a, 0, 10), Atomics.load(a, 0)]
let a = new Uint8Array(4); [Atomics.add(a, 0, 250), Atomics.add(a, 0, 10), Atomics.sub(a, 0, 5), Atomics.load(a, 0)]
let a = new Int8Array(4); [Atomics.store(a, 1, 200), Atomics.load(a, 1), Atomics.exchange(a, 1, -5), Atomics.load(a, 1)]
let a = new Int16Array(4); [Atomics.store(a, 1, 40000), Atomics.load(a, 1), Atomics.xor(a, 1, 0xffff), Atomics.load(a, 1)]
let a = new Uint16Array(4); [Atomics.store(a, 1, -1), Atomics.and(a, 1, 0xf0f), Atomics.or(a, 1, 0xf000), Atomics.load(a, 1)]
let a = new Uint32Array(4); [Atomics.store(a, 1, -1), Atomics.load(a, 1), Atomics.add(a, 1, 2), Atomics.load(a, 1)]
let a = new BigInt64Array(4); [Atomics.store(a, 1, -1n), Atomics.load(a, 1), Atomics.add(a, 1, 2n), Atomics.sub(a, 1, 2n ** 63n), Atomics.load(a, 1)]
let a = new BigUint64Array(4); [Atomics.store(a, 1, -1n), Atomics.load(a, 1), Atomics.add(a, 1, 2n), Atomics.xor(a, 1, 2n ** 63n), Atomics.load(a, 1)]
let a = new Int32Array(2); [Atomics.compareExchange(a, 0, 0, 7), Atomics.compareExchange(a, 0, 0, 9), Atomics.compareExchange(a, 0, 7, 9), a[0]]
let a = new Int8Array([-1]); [Atomics.compareExchange(a, 0, 255, 7), a[0]]
let a = new Uint8Array([255]); [Atomics.compareExchange(a, 0, -1, 7), a[0]]
let a = new BigInt64Array([-1n]); [Atomics.compareExchange(a, 0, 2n ** 64n - 1n, 7n), a[0]]
let a = new Int32Array(1); [Atomics.store(a, 0, 3.7), Atomics.store(a, 0, -0), Atomics.store(a, 0, NaN), Atomics.store(a, 0, Infinity), Atomics.store(a, 0, "12"), a[0]]
let a = new Int32Array(1); [Atomics.store(a, 0, 2 ** 40 + 5), a[0]]
Atomics.load(new Float64Array(1), 0)
Atomics.load(new Float32Array(1), 0)
Atomics.load(new Uint8ClampedArray(1), 0)
Atomics.store(new Float64Array(1), 0, 1)
Atomics.add([1], 0, 1)
Atomics.add({}, 0, 1)
Atomics.add(undefined, 0, 1)
Atomics.load(new Int32Array(2), 2) //=> throws RangeError: Invalid atomic access index: 2
Atomics.load(new Int32Array(2), -1) //=> throws RangeError: Invalid atomic access index: -1
Atomics.load(new Int32Array(2), "x")
Atomics.load(new Int32Array(2), "1.9")
Atomics.load(new Int32Array(2), 2 ** 60) //=> throws RangeError: Invalid atomic access index: 1152921504606847000
Atomics.load(new Int32Array(2), Symbol())
Atomics.add(new BigInt64Array(1), 0, 1)
Atomics.add(new Int32Array(1), 0, 1n)
Atomics.load(new Int32Array(1))
let b = new ArrayBuffer(8); let a = new Int32Array(b); b.transfer(); Atomics.load(a, 0)
let b = new ArrayBuffer(8); let a = new Int32Array(b); b.transfer(); Atomics.store(a, 0, 0)
let b = new ArrayBuffer(8); let a = new Int32Array(b); b.transfer(); Atomics.add(a, 0, 0)
let b = new ArrayBuffer(8); let a = new Int32Array(b); Atomics.store(a, 0, { valueOf: () => { b.transfer(); return 1 } })
let b = new ArrayBuffer(8); let a = new Int32Array(b); Atomics.compareExchange(a, 0, { valueOf: () => { b.transfer(); return 1 } }, 1) //=> throws TypeError: Cannot perform Atomics.compareExchange on a detached or out-of-bounds ArrayBuffer
let b = new ArrayBuffer(8, { maxByteLength: 16 }); let a = new Int32Array(b); Atomics.or(a, 1, { valueOf: () => { b.resize(4); return 1 } }) //=> throws RangeError: Invalid atomic access index: 1
let b = new ArrayBuffer(8, { maxByteLength: 16 }); let a = new Int32Array(b, 4); Atomics.or(a, 0, { valueOf: () => { b.resize(0); return 1 } })
let b = new ArrayBuffer(8); let a = new Int32Array(b); Atomics.load(a, { valueOf: () => { b.transfer(); return 0 } })
let log = []; let v = n => ({ valueOf: () => { log.push(n); return 0 } }); Atomics.compareExchange(new Int32Array(1), v("i"), v("e"), v("r")); log
[1, 2, 3, 4, 5, 8, 16, "4", 4.5, NaN, undefined].map(x => Atomics.isLockFree(x)) //=> [true, true, false, true, false, true, false, true, true, false, false]
Atomics.isLockFree(1n)
Atomics.notify(new Int32Array(4), 0)
Atomics.notify(new Int32Array(4), 0, 1)
Atomics.notify(new Int16Array(4), 0, 1)
Atomics.notify(new BigUint64Array(4), 0, 1)
Atomics.notify([], 0, 1)
Atomics.notify(new Int32Array(4), 4) //=> throws RangeError: Invalid atomic access index: 4
Atomics.notify(new Int32Array(4), 0, Symbol())
Atomics.notify(new Int32Array(4), "1e3") //=> throws RangeError: Invalid atomic access index: 1000
Atomics.load(new Int32Array(4), "1e3") //=> throws RangeError: Invalid atomic access index: 1e3
Atomics.notify(new Int32Array(new SharedArrayBuffer(16)), 0)
let b = new ArrayBuffer(8); let a = new Int32Array(b); b.transfer(); Atomics.notify(a, 0)
Atomics.wait(new Int32Array(4), 0, 0, 0)
Atomics.wait(new Int16Array(new SharedArrayBuffer(16)), 0, 0, 0)
Atomics.wait(new Int32Array(new SharedArrayBuffer(16)), 0, 1, 0)
Atomics.wait(new Int32Array(new SharedArrayBuffer(16)), 0, 0, 0)
Atomics.wait(new Int32Array(new SharedArrayBuffer(16)), 0, 0, 5)
Atomics.wait(new Int32Array(new SharedArrayBuffer(16)), 0, 0, -5)
Atomics.wait(new Int32Array(new SharedArrayBuffer(16)), 0, 1)
Atomics.wait(new Int32Array(new SharedArrayBuffer(16)), 4, 1) //=> throws RangeError: Invalid atomic access index: 4
Atomics.wait(new BigInt64Array(new SharedArrayBuffer(16)), 1, 0n, 1)
Atomics.wait(new BigInt64Array(new SharedArrayBuffer(16)), 1, 2n ** 64n, 1)
Atomics.wait(new BigInt64Array(new SharedArrayBuffer(16)), 1, 1n, 1)
Atomics.wait(new BigInt64Array(new SharedArrayBuffer(16)), 1, 1, 1)
Atomics.waitAsync(new Int32Array(4), 0, 0, 0)
let a = new Int32Array(new SharedArrayBuffer(16)); [Atomics.waitAsync(a, 0, 1), Atomics.waitAsync(a, 0, 0, 0)]
let a = new Int32Array(new SharedArrayBuffer(16)); let log = []; let r = Atomics.waitAsync(a, 0, 0); r.value.then(v => log.push(v)); log.push(r.async, r.value instanceof Promise, Atomics.notify(a, 0)); log
let a = new Int32Array(new SharedArrayBuffer(16)); let log = []; let r = Atomics.waitAsync(a, 0, 0, 5); r.value.then(v => log.push(v)); log
let a = new Int32Array(new SharedArrayBuffer(16)); let log = []; let r = Atomics.waitAsync(a, 0, 0, 5); r.value.then(v => log.push(v)); log.push(Atomics.notify(a, 0)); log
let a = new Int32Array(new SharedArrayBuffer(16)); let log = []; [1, 2, 3].forEach(i => Atomics.waitAsync(a, 0, 0).value.then(v => log.push(i, v))); log.push(Atomics.notify(a, 1), Atomics.notify(a, 0, 2), Atomics.notify(a, 0, 0), Atomics.notify(a, 0, 5), Atomics.notify(a, 0)); log
let a = new Int32Array(new SharedArrayBuffer(16)); let log = []; [300, 100, 200].forEach(i => Atomics.waitAsync(a, 0, 0, i).value.then(v => log.push(i, v))); Atomics.waitAsync(a, 1, 0, 1000000); Atomics.notify(a, 1); log
let a = new BigInt64Array(new SharedArrayBuffer(16)); let log = []; Atomics.waitAsync(a, 1, 0n).value.then(v => log.push(v)); log.push(Atomics.notify(a, 1)); log
Atomics.waitAsync(new BigInt64Array(new SharedArrayBuffer(16)), 1, 1, 1)
let s = new SharedArrayBuffer(16); let a = new Int32Array(s); let c = new Int32Array(s, 4); let log = []; Atomics.waitAsync(a, 1, 0).value.then(v => log.push(v)); log.push(Atomics.notify(c, 0)); log
[Atomics.pause(), Atomics.pause(1), Atomics.pause(-5), Atomics.pause(2 ** 40), Atomics.pause(undefined)]
Atomics.pause(1.5)
Atomics.pause(NaN)
Atomics.pause(Infinity)
Atomics.pause("1")
Atomics.pause(null)
