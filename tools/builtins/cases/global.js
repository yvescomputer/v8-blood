// One program per line; its value is compared with Node.
[parseInt("12px"), parseInt("0x1f"), parseInt("z", 36), parseInt("10", 2), parseInt(""), parseInt("  -42 "), parseInt("9", 8), parseInt(null, 36), parseInt("1e3"), parseInt(0.0000005), parseInt("123", 37), parseInt("-0")]
[parseFloat("3.14abc"), parseFloat("."), parseFloat("-.5e-2x"), parseFloat("Infinityx"), parseFloat("0x10"), parseFloat(" \n7"), parseFloat("-0"), parseFloat("1e1000"), parseFloat()]
[isNaN(), isNaN("a"), isNaN("1"), isNaN({}), isNaN([5]), isNaN(NaN), isNaN(null)]
[isFinite(), isFinite("1"), isFinite(Infinity), isFinite(null), isFinite("x"), isFinite(1e308)]
isNaN(Symbol())
isFinite(1n)
encodeURIComponent("a b&c/\u00e9\u20ac\ud83d\ude00")
encodeURI("http://x.y/a b?q=\u00e9#h")
encodeURIComponent("\ud800")
encodeURI("\udc00a")
decodeURIComponent("%41%C3%A9%E2%82%AC%F0%9F%98%80")
decodeURI("%2f%41%23")
decodeURIComponent("%")
decodeURIComponent("%E2%82")
decodeURI("%C0%80")
[escape("a b\u00e9\u20ac+@*_-./"), unescape("%u20AC%E9%zz%u12"), escape(), unescape()]
[eval(5), eval(), eval([1])]
[eval.length, eval.name, parseInt.length, parseFloat.name, isNaN.length, escape.name, decodeURI.length, encodeURIComponent.length]
[parseInt === Number.parseInt, parseFloat === Number.parseFloat]
globalThis === globalThis.globalThis
Object.getOwnPropertyDescriptor(globalThis, "NaN")
Object.getOwnPropertyDescriptor(globalThis, "undefined")
Object.getOwnPropertyDescriptor(globalThis, "parseInt").enumerable
Object.prototype.toString.call(globalThis) //= "[object Object]"
[Boolean(0), Boolean("a"), new Boolean(false) ? 1 : 2, Boolean.length, Boolean.prototype.toString.call(true), new Boolean(true).valueOf()]
Boolean.prototype.toString.call(1)
Boolean.prototype.valueOf.call({})
Reflect.ownKeys(Boolean.prototype)
Object.prototype.toString.call(Boolean.prototype)
Reflect.ownKeys(globalThis).filter((k) => k !== "Intl" && k !== "Temporal").slice(0, 65).join(" ") //=> "Object Function Array Number parseFloat parseInt Infinity NaN undefined Boolean String Symbol Date Promise RegExp Error AggregateError EvalError RangeError ReferenceError SyntaxError TypeError URIError SuppressedError globalThis JSON Math ArrayBuffer Atomics Uint8Array Int8Array Uint16Array Int16Array Uint32Array Int32Array BigUint64Array BigInt64Array Uint8ClampedArray Float32Array Float64Array Float16Array DataView Map BigInt Set Iterator WeakMap WeakSet Proxy Reflect FinalizationRegistry WeakRef DisposableStack AsyncDisposableStack decodeURI decodeURIComponent encodeURI encodeURIComponent escape unescape eval isFinite isNaN console SharedArrayBuffer"
