// Number, Math, BigInt and the functions of the global object
[Number(), Number(""), Number("0x1f"), Number(" 12 "), Number(null), Number(undefined), Number(true), Number("1e1000"), Number(12n), Number([5])]
Number(Symbol())
new Number(5) + 1
typeof new Number(5n) + new Number(5n)
[(1.005).toFixed(2), (1e21).toFixed(2), (-1.5).toFixed(0), (0).toFixed(3), (123.456).toFixed(), NaN.toFixed(1), (-Infinity).toFixed(1), (0.000001).toFixed(7), (1.45).toFixed(1), (-0.0000001).toFixed(2)]
(1).toFixed(101)
(1).toFixed(-1)
NaN.toFixed(101)
Number.prototype.toFixed.call("1")
Number.prototype.toFixed.call(new Number(3), 2)
[(12345).toExponential(), (12345).toExponential(2), (0).toExponential(), (0.00015).toExponential(1), NaN.toExponential(200), Infinity.toExponential(200), (-1.5e-9).toExponential(3), (123456).toExponential(undefined)]
(1).toExponential(101)
[(123.456).toPrecision(4), (0.000123).toPrecision(2), (1e21).toPrecision(3), (123456).toPrecision(2), (5).toPrecision(), NaN.toPrecision(0), (0).toPrecision(5), (1.25).toPrecision(2), (-1.35).toPrecision(2)]
(1).toPrecision(0)
(1).toPrecision(101)
[(255).toString(16), (255).toString(2), (-255).toString(36), (0.5).toString(2), (0.1).toString(3), (1e21).toString(7), NaN.toString(2), (-Infinity).toString(5), (-0).toString(2), (2 ** 53).toString(36), (3.14159).toString(16)]
(1).toString(1)
(1).toString(37)
(1).toString(NaN)
(1).toString("16") + (17).toString(16.9)
Number.prototype.toString.call({})
Number.prototype.valueOf.call("1")
Number.prototype.toString.call(new Number(7)) + Number.prototype.valueOf.call(new Number(7))
[1e21, 1e-7, 123456789012345680000, 1.7976931348623157e308, 5e-324, -0, 0.1 + 0.2, 100, 1e5, 4294967296, -2147483648].map(String)
[(1234567.891).toLocaleString(), (0).toLocaleString(), (-0).toLocaleString(), NaN.toLocaleString(), Infinity.toLocaleString(), (-Infinity).toLocaleString(), (1e21).toLocaleString(), (999.9995).toLocaleString(), (-1234.5).toLocaleString(), (0.0004).toLocaleString(), (0.0005).toLocaleString(), (1.0005).toLocaleString(), (123).toLocaleString(), (1000).toLocaleString(), (1e-10).toLocaleString(), (-0.0001).toLocaleString(), (123456.7).toLocaleString(), (9999999.9999).toLocaleString()]
[Number.isFinite(1), Number.isFinite("1"), Number.isFinite(Infinity), Number.isFinite(1.5), Number.isFinite(NaN)]
[Number.isInteger(1), Number.isInteger(1.5), Number.isInteger(1e300), Number.isInteger("1"), Number.isInteger(-0), Number.isInteger(Infinity)]
[Number.isNaN(NaN), Number.isNaN("x"), Number.isNaN(1), Number.isNaN(0 / 0)]
[Number.isSafeInteger(2 ** 53), Number.isSafeInteger(2 ** 53 - 1), Number.isSafeInteger(-(2 ** 53) + 1), Number.isSafeInteger(1.5), Number.isSafeInteger("1")]
[parseFloat("3.14abc"), parseFloat("  -5e3x"), parseFloat("abc"), parseFloat(""), parseFloat("Infinityx"), parseFloat("0x10"), parseFloat("-0"), parseFloat(-0), parseFloat("12"), parseFloat(1.5), parseFloat(".5."), parseFloat({ toString() { return "7" } }), parseFloat("-.5"), parseFloat("1e"), parseFloat("1e+")]
[parseInt("42px"), parseInt("0x1F"), parseInt("0x1F", 16), parseInt("11", 2), parseInt("z", 36), parseInt("9", 8), parseInt(""), parseInt("-0"), parseInt(1e21), parseInt(0.0000005), parseInt(123.9), parseInt(-5.5), parseInt("123", 37), parseInt("123", 1), parseInt(null, 36), parseInt("12", "10"), parseInt(-0), parseInt("0b1"), parseInt("  7"), parseInt(4e9), parseInt(-0.5)]
[parseInt("900719925474099267"), parseInt("1".repeat(30), 10), parseInt("1".repeat(60), 2), parseInt("zzzzzzzzzzzzzzz", 36), parseInt("1000000000000000000001", 16)]
parseInt("1", Symbol())
parseInt === Number.parseInt && parseFloat === Number.parseFloat
[Number.MAX_VALUE, Number.MIN_VALUE, Number.NaN, Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER, Number.EPSILON]
Object.getOwnPropertyNames(Number)
Object.getOwnPropertyNames(Number.prototype)
Object.getOwnPropertyDescriptor(Number, "MAX_VALUE")
[Math.abs(-5), Math.abs(-1.5), Math.abs(-0), Math.abs("-3"), Math.abs(null), Math.abs(), Math.abs(-2147483648), Math.abs(-Infinity)]
Math.abs(1n)
Math.abs(Symbol())
[Math.ceil(1.2), Math.ceil(-0.5), Math.floor(-1.5), Math.floor(-0), Math.trunc(-1.9), Math.trunc(0.9), Math.trunc(-0.9), Math.round(2.5), Math.round(-2.5), Math.round(-0.2), Math.round(0.49999999999999994), Math.round(4503599627370495.5), Math.round(-0.5), Math.round(1e300), Math.floor(NaN)]
[Math.max(), Math.min(), Math.max(1, 2, 3), Math.min(1, "0", 3), Math.max(NaN, 1), Math.max(1, NaN), Math.max(-0, 0), Math.min(0, -0), Math.max(-0, -0), Math.min(0, 0)]
let log = []; Math.max({ valueOf() { log.push(1); return NaN } }, { valueOf() { log.push(2); return 1 } }); log
[Math.hypot(), Math.hypot(3, 4), Math.hypot(-3), Math.hypot(1, 2, 3), Math.hypot(1, 1, 1, 1), Math.hypot(NaN, Infinity), Math.hypot(NaN, 1), Math.hypot(1e200, 1e200), Math.hypot(0, 0), Math.hypot(1, 2, 3, 4, 5, 6), Math.hypot(0.1, 0.2, 0.3), Math.hypot(0.1, 0.2, 0.3, 0.4), Math.hypot(1, 2, NaN, Infinity), Math.hypot(-0)]
[Math.sign(-3), Math.sign(3), Math.sign(-0), Math.sign(0), Math.sign(NaN), Math.sign("-7")]
[Math.clz32(1), Math.clz32(0), Math.clz32(-1), Math.clz32(0.5), Math.clz32(2 ** 32), Math.clz32(NaN)]
[Math.imul(3, 4), Math.imul(0xffffffff, 5), Math.imul(2 ** 31, 2), Math.imul(65537, 65537), Math.imul(1.9, 2)]
[Math.fround(5.5), Math.fround(5.05), Math.fround(1e40), Math.fround(-0), Math.fround(NaN), Math.fround(1.401298464324817e-45)]
[Math.f16round(5.05), Math.f16round(65520), Math.f16round(65519), Math.f16round(-0), Math.f16round(5.960464477539063e-8), Math.f16round(2.98e-8), Math.f16round(1.0009765625)]
[Math.sqrt(2), Math.sqrt(-1), Math.cbrt(27), Math.cbrt(2), Math.exp(1), Math.expm1(1e-10), Math.log(10), Math.log1p(1e-10), Math.log10(1000), Math.log2(8), Math.log(-1), Math.log(0)]
[Math.sin(1), Math.cos(1), Math.tan(1), Math.asin(1), Math.acos(0.5), Math.atan(1), Math.atan2(1, -1), Math.atan2(-0, -1), Math.sinh(1), Math.cosh(1), Math.tanh(1), Math.asinh(1), Math.acosh(2), Math.sin(1e22), Math.cos(-Infinity)]
[Math.pow(2, 10), Math.pow(2, 0.5), Math.pow(-8, 1 / 3), Math.pow(1, Infinity), Math.pow(NaN, 0), Math.pow(10, 308), Math.pow(10, -5), Math.pow(-2, 3), Math.pow(0, -1), Math.pow(-0, -3)]
let x = Math.random(); let y = Math.random(); [x >= 0 && x < 1, x !== y]
[Math.E, Math.LN10, Math.LN2, Math.LOG10E, Math.LOG2E, Math.PI, Math.SQRT1_2, Math.SQRT2]
Object.getOwnPropertyNames(Math).join() //= "abs,acos,acosh,asin,asinh,atan,atanh,atan2,ceil,cbrt,expm1,clz32,cos,cosh,exp,floor,f16round,fround,hypot,imul,log,log1p,log2,log10,max,min,pow,random,round,sign,sin,sinh,sqrt,sumPrecise,tan,tanh,trunc,E,LN10,LN2,LOG10E,LOG2E,PI,SQRT1_2,SQRT2"
Math.atanh(0.5) //= 0.5493061443340549
Object.prototype.toString.call(Math) + Math.max.length + Math.hypot.length + Math.atan2.length + Math.random.length
[Math.sumPrecise([1, 2, 3]), Math.sumPrecise([0.1, 0.2, 0.3]), Math.sumPrecise([1e20, 0.1, -1e20]), Math.sumPrecise([]), Math.sumPrecise([-0]), Math.sumPrecise([-0, 0]), Math.sumPrecise([Infinity, 1]), Math.sumPrecise([Infinity, -Infinity]), Math.sumPrecise([NaN]), Math.sumPrecise([1e308, 1e308]), Math.sumPrecise([1e308, 1e308, -1e308]), Math.sumPrecise([-Infinity]), Math.sumPrecise([5e-324, 5e-324]), Math.sumPrecise([-5e-324])]
[Math.sumPrecise([1.5, -2.5]), Math.sumPrecise([1e300, 1, -1e300]), Math.sumPrecise([9007199254740992, 1]), Math.sumPrecise([9007199254740992, 1, 1e-300]), Math.sumPrecise([-9007199254740992, -1]), Math.sumPrecise([-9007199254740992, -1, -1e-300]), Math.sumPrecise([-9007199254740994, -1]), Math.sumPrecise([-0.1, -0.2, -0.3]), Math.sumPrecise([2.2250738585072014e-308, -5e-324]), Math.sumPrecise([1, 2 ** -53, 2 ** -54]), Math.sumPrecise([-1, -(2 ** -53)]), Math.sumPrecise([4, 0.1])]
let a = []; for (let i = 0; i < 5000; i++) a.push((i % 7) * 0.1 - (i % 3) * 1e10); Math.sumPrecise(a)
Math.sumPrecise()
Math.sumPrecise(1) //= throws TypeError: 1 is not iterable
Math.sumPrecise([1, "2"])
Math.sumPrecise([1, , 2])
Math.sumPrecise([1, 2n])
let closed = 0; let r; try { Math.sumPrecise({ [Symbol.iterator]() { return { next() { return { value: "a" } }, return() { closed++; return {} } } } }) } catch (e) { r = e.message } [closed, r]
Math.sumPrecise({ [Symbol.iterator]() { return 1 } })
[BigInt(5), BigInt("0x10"), BigInt(" 12 "), BigInt(""), BigInt(true), BigInt("-7"), BigInt({ valueOf() { return 9 } })]
BigInt(1.5)
BigInt("1.5")
BigInt(undefined)
BigInt(null)
BigInt(Symbol())
new BigInt(1)
[BigInt.asUintN(8, 257n), BigInt.asIntN(8, 255n), BigInt.asUintN(64, -1n), BigInt.asIntN(0, 5n), BigInt.asIntN(64, 2n ** 63n), BigInt.asUintN(200, -1n)]
BigInt.asUintN(-1, 1n) //= throws RangeError: Invalid value -1: not (convertible to) a safe integer
BigInt.asIntN(2 ** 53, 1n) //= throws RangeError: Invalid value 9007199254740992: not (convertible to) a safe integer
BigInt.asIntN(8, 1)
BigInt.asUintN(8, "300")
[(255n).toString(16), (-255n).toString(2), (0n).toString(), (2n ** 100n).toString(), (2n ** 100n).toString(36)]
(1n).toString(1)
BigInt.prototype.toString.call(1)
BigInt.prototype.valueOf.call(Object(5n))
[(1234567n).toLocaleString(), (-1000n).toLocaleString(), (0n).toLocaleString(), (999n).toLocaleString(), (2n ** 70n).toLocaleString()]
[Object.getOwnPropertyNames(BigInt), Object.getOwnPropertyNames(BigInt.prototype), Object.prototype.toString.call(1n)]
[encodeURI("a b&c=d/é😀?#"), encodeURIComponent("a b&c=d/é😀?#[]"), decodeURI("%41%20%23%C3%A9%F0%9F%98%80"), decodeURIComponent("%41%20%23%C3%A9%F0%9F%98%80"), encodeURIComponent()]
encodeURIComponent("\ud800")
encodeURI("\udc00a")
decodeURIComponent("%")
decodeURIComponent("%E0%A4%A")
decodeURI("%C0%80")
[escape("a b+é/あ@*_-."), unescape("a%20b%u3042%zz%e9%"), escape(), unescape("abc")]
[isFinite("5"), isFinite(Infinity), isFinite("x"), isNaN("x"), isNaN(undefined), isNaN(""), isNaN(5)]
isNaN(1n)
eval(5) + typeof eval({})
[decodeURI.length, encodeURIComponent.length, escape.length, isNaN.length, eval.length, unescape.name]
