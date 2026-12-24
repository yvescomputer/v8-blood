// One program per line; its value is compared with Node.
new ArrayBuffer(8).byteLength
new ArrayBuffer(8)
ArrayBuffer(8)
new ArrayBuffer(-1)
new ArrayBuffer(1.7).byteLength
new ArrayBuffer("3").byteLength
new ArrayBuffer().byteLength
new ArrayBuffer(2 ** 53)
new ArrayBuffer(2 ** 60)
new ArrayBuffer(Symbol())
[ArrayBuffer.name, ArrayBuffer.length, SharedArrayBuffer.name, SharedArrayBuffer.length]
Object.prototype.toString.call(new ArrayBuffer(1)) + Object.prototype.toString.call(new SharedArrayBuffer(1))
Object.getOwnPropertyNames(ArrayBuffer.prototype)
Object.getOwnPropertyNames(SharedArrayBuffer.prototype)
Object.getOwnPropertyNames(ArrayBuffer)
let r = new ArrayBuffer(4, { maxByteLength: 8 }); [r.byteLength, r.maxByteLength, r.resizable, r.detached]
let r = new ArrayBuffer(4); [r.byteLength, r.maxByteLength, r.resizable, r.detached]
new ArrayBuffer(4, { maxByteLength: 2 })
new ArrayBuffer(4, { maxByteLength: -2 })
new ArrayBuffer(4, { maxByteLength: undefined }).resizable
new ArrayBuffer(4, 5).resizable
let log = []; try { new ArrayBuffer({ valueOf: () => { log.push("len"); return 2 } }, { get maxByteLength() { log.push("max"); return { valueOf: () => { log.push("conv"); return 1 } } } }) } catch (e) { log.push(e.message) }; log
[ArrayBuffer.isView(), ArrayBuffer.isView({}), ArrayBuffer.isView(new Uint8Array(1)), ArrayBuffer.isView(new DataView(new ArrayBuffer(1))), ArrayBuffer.isView(new ArrayBuffer(1))]
let b = new ArrayBuffer(8); ArrayBuffer[Symbol.species] === ArrayBuffer
let b = new Uint8Array([1, 2, 3, 4, 5]).buffer; [Array.from(new Uint8Array(b.slice(1, 3))), Array.from(new Uint8Array(b.slice(-2))), Array.from(new Uint8Array(b.slice())), Array.from(new Uint8Array(b.slice(4, 1))), Array.from(new Uint8Array(b.slice(1, undefined))), Array.from(new Uint8Array(b.slice(NaN, 1.9)))]
ArrayBuffer.prototype.slice.call(new SharedArrayBuffer(1))
ArrayBuffer.prototype.slice.call({})
SharedArrayBuffer.prototype.slice.call(new ArrayBuffer(1))
Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, "byteLength").get.call(new SharedArrayBuffer(1))
Object.getOwnPropertyDescriptor(SharedArrayBuffer.prototype, "byteLength").get.call(new ArrayBuffer(1))
Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, "maxByteLength").get.call(1)
Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, "resizable").get.call(1)
Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, "detached").get.call(1)
let b = new ArrayBuffer(4); b.constructor = { [Symbol.species]: function (n) { return b } }; b.slice(0)
let b = new ArrayBuffer(4); b.constructor = { [Symbol.species]: function (n) { return {} } }; b.slice(0)
let b = new ArrayBuffer(4); b.constructor = { [Symbol.species]: function (n) { return new ArrayBuffer(1) } }; b.slice(0)
let b = new ArrayBuffer(4); b.constructor = { [Symbol.species]: function (n) { return new ArrayBuffer(n + 2) } }; b.slice(1).byteLength
let b = new ArrayBuffer(4); b.constructor = { [Symbol.species]: function (n) { b.transfer(); return new ArrayBuffer(n) } }; b.slice(1).byteLength
let b = new ArrayBuffer(4); b.constructor = 1; b.slice(0)
let r = new ArrayBuffer(4, { maxByteLength: 8 }); r.resize(8); let u = new Uint8Array(r); u[7] = 9; r.resize(2); r.resize(8); [r.byteLength, u[7], u.length]
let r = new ArrayBuffer(4, { maxByteLength: 8 }); r.resize(9)
let r = new ArrayBuffer(4, { maxByteLength: 8 }); r.resize(-1)
new ArrayBuffer(4).resize(2)
ArrayBuffer.prototype.resize.call({}, 1)
let r = new ArrayBuffer(4, { maxByteLength: 8 }); r.transfer(); r.resize(1)
let r = new ArrayBuffer(4, { maxByteLength: 8 }); let t = r.transfer(); [r.byteLength, r.maxByteLength, r.detached, r.resizable, t.byteLength, t.maxByteLength, t.resizable]
let r = new ArrayBuffer(4, { maxByteLength: 8 }); let t = r.transferToFixedLength(6); [r.byteLength, r.maxByteLength, r.detached, t.byteLength, t.maxByteLength, t.resizable]
let b = new Uint8Array([1, 2, 3]).buffer; let t = b.transfer(5); [Array.from(new Uint8Array(t)), b.byteLength, b.detached]
let b = new Uint8Array([1, 2, 3]).buffer; let t = b.transfer(2); [Array.from(new Uint8Array(t)), b.byteLength, b.detached]
let b = new Uint8Array([1, 2, 3]).buffer; b.transfer(); b.transfer()
let b = new Uint8Array([1, 2, 3]).buffer; b.transfer(); b.slice()
let r = new ArrayBuffer(4, { maxByteLength: 8 }); r.transfer(9)
new SharedArrayBuffer(4).transfer
let g = new SharedArrayBuffer(4, { maxByteLength: 8 }); g.grow(6); [g.byteLength, g.maxByteLength, g.growable]
let g = new SharedArrayBuffer(4, { maxByteLength: 8 }); g.grow(3)
let g = new SharedArrayBuffer(4, { maxByteLength: 8 }); g.grow(9)
new SharedArrayBuffer(4).grow(4)
let g = new SharedArrayBuffer(4); [g.byteLength, g.maxByteLength, g.growable]
let s = new SharedArrayBuffer(4); new Uint8Array(s)[1] = 7; let t = s.slice(1, 3); [t instanceof SharedArrayBuffer, Array.from(new Uint8Array(t))]
SharedArrayBuffer(1)
new SharedArrayBuffer(-1)
Object.getPrototypeOf(Reflect.construct(ArrayBuffer, [1], Array)) === Array.prototype
let r = new ArrayBuffer(4, { maxByteLength: 8 }); let c = r.slice(1); [c.byteLength, c.resizable]
let r = new ArrayBuffer(8, { maxByteLength: 8 }); r.resize({ valueOf() { r.transfer(); return 1 } })
let r = new ArrayBuffer(8); r.transfer({ valueOf() { r.transfer(); return 1 } })
let v = new DataView(new ArrayBuffer(16), 2, 10); [v.byteLength, v.byteOffset, v.buffer.byteLength]
new DataView(new ArrayBuffer(16), 17)
new DataView(new ArrayBuffer(16), 2, 15)
new DataView(new ArrayBuffer(16), -1)
new DataView(new ArrayBuffer(16), 0, -1)
new DataView({})
new DataView()
DataView(new ArrayBuffer(1))
[DataView.name, DataView.length, Object.prototype.toString.call(new DataView(new ArrayBuffer(1)))]
Object.getOwnPropertyNames(DataView.prototype)
let v = new DataView(new ArrayBuffer(16)); v.setInt8(0, -5); v.setUint8(1, 300); [v.getInt8(0), v.getUint8(0), v.getInt8(1), v.getUint8(1), v.getInt16(0), v.getInt16(0, true), v.getUint16(0), v.getUint16(0, true)]
let v = new DataView(new ArrayBuffer(16)); v.setInt32(1, 0x12345678); [v.getInt32(1), v.getInt32(1, true), v.getUint32(1, true), v.getUint8(1), v.getUint8(4), v.setInt32(1, -2), v.getUint32(1), v.getInt32(1)]
let v = new DataView(new ArrayBuffer(16)); v.setFloat64(3, 3.141592653589793); [v.getFloat64(3), v.getFloat64(3, true), v.getFloat32(3), v.getFloat16(3), v.getBigInt64(3), v.getBigUint64(3, true)]
let v = new DataView(new ArrayBuffer(16)); v.setFloat32(3, 1.1); v.setFloat16(8, 1.1, true); [v.getFloat32(3), v.getFloat16(8, true), v.getUint16(8), v.getUint32(3)]
let v = new DataView(new ArrayBuffer(16)); v.setBigInt64(3, -3n); v.setBigUint64(3, 2n ** 64n + 5n, true); [v.getBigInt64(3), v.getBigInt64(3, true), v.getBigUint64(3)]
let v = new DataView(new ArrayBuffer(16)); v.setBigInt64(3, -3n); [v.getBigInt64(3), v.getBigUint64(3), v.getBigUint64(3, true)]
let v = new DataView(new ArrayBuffer(16)); v.setBigInt64(3, 3)
let v = new DataView(new ArrayBuffer(16)); v.setInt8(3, 3n)
let v = new DataView(new ArrayBuffer(4)); v.getInt32(1)
let v = new DataView(new ArrayBuffer(4)); v.getInt32(-1)
let v = new DataView(new ArrayBuffer(4)); v.setInt32(-1, 1)
let v = new DataView(new ArrayBuffer(4)); v.setFloat64(0, 1)
let v = new DataView(new ArrayBuffer(4)); [v.getInt8(), v.getInt8("2"), v.setInt8(0), v.getInt8(0)]
DataView.prototype.getInt8.call({}, 0)
DataView.prototype.setFloat16.call(1, 0)
DataView.prototype.getBigInt64.call(new Uint8Array(8), 0)
Object.getOwnPropertyDescriptor(DataView.prototype, "byteLength").get.call({})
Object.getOwnPropertyDescriptor(DataView.prototype, "byteOffset").get.call({})
Object.getOwnPropertyDescriptor(DataView.prototype, "buffer").get.call({})
let b = new ArrayBuffer(4); let v = new DataView(b); b.transfer(); v.getInt8(0)
let b = new ArrayBuffer(4); let v = new DataView(b); b.transfer(); v.setInt8(0, 1)
let b = new ArrayBuffer(4); let v = new DataView(b); b.transfer(); v.byteLength
let b = new ArrayBuffer(4); let v = new DataView(b); b.transfer(); v.byteOffset
let b = new ArrayBuffer(4); b.transfer(); new DataView(b)
let b = new ArrayBuffer(4); new DataView(b, { valueOf() { b.transfer(); return 0 } })
let log = []; let v = new DataView(new ArrayBuffer(4)); try { v.setInt8({ valueOf() { log.push("index"); return 9 } }, { valueOf() { log.push("value"); return 9 } }) } catch (e) { log.push(e.message) }; log
let r = new ArrayBuffer(8, { maxByteLength: 16 }); let v = new DataView(r, 2); r.resize(12); let n = v.byteLength; r.resize(1); let log = [n]; try { v.byteLength } catch (e) { log.push(e.message) }; try { v.byteOffset } catch (e) { log.push(e.message) }; try { v.getInt8(0) } catch (e) { log.push(e.message) }; try { v.setInt8(0, 1) } catch (e) { log.push(e.message) }; r.resize(4); log.push(v.byteLength); log
let r = new ArrayBuffer(8, { maxByteLength: 16 }); let v = new DataView(r, 2, 4); r.resize(5); let log = []; try { v.byteLength } catch (e) { log.push(e.message) }; try { v.getInt8(0) } catch (e) { log.push(e.message) }; r.resize(6); log.push(v.byteLength); log
let r = new ArrayBuffer(8, { maxByteLength: 16 }); new DataView(r, 2, 7)
let g = new SharedArrayBuffer(4, { maxByteLength: 8 }); let v = new DataView(g, 1); g.grow(8); [v.byteLength, v.getInt8(6)]
Object.getPrototypeOf(Reflect.construct(DataView, [new ArrayBuffer(1)], Array)) === Array.prototype
let r = new ArrayBuffer(8, { maxByteLength: 16 }); let v = Reflect.construct(DataView, [r, 1], Object); let get = Object.getOwnPropertyDescriptor(DataView.prototype, "byteLength").get; r.resize(16); get.call(v)
