// Date, in the time zone Europe/Zurich
let d = new Date(2026, 11, 24, 3, 4, 5, 6); [d.getTime(), d.getFullYear(), d.getMonth(), d.getDate(), d.getDay(), d.getHours(), d.getMinutes(), d.getSeconds(), d.getMilliseconds(), d.getTimezoneOffset(), d.getYear(), d.valueOf()]
let d = new Date(2026, 6, 24, 3, 4, 5, 6); [d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCDay(), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds(), d.getUTCMilliseconds(), d.getTimezoneOffset()]
let d = new Date(NaN); [d.getTime(), d.getFullYear(), d.getMonth(), d.getDate(), d.getDay(), d.getHours(), d.getMinutes(), d.getSeconds(), d.getMilliseconds(), d.getTimezoneOffset(), d.getYear(), d.getUTCDay(), d.getUTCMilliseconds()]
let d = new Date(-1); [d.getFullYear(), d.getHours(), d.getMilliseconds(), d.getUTCFullYear(), d.getUTCMilliseconds(), d.getUTCDay()]
let d = new Date(1800, 0, 1); [d.getTime(), d.getTimezoneOffset(), d.toString()] //= [-5364664448000, -34.13333333333333, "Wed Jan 01 1800 00:00:00 GMT+0034 (Central European Standard Time)"]
let d = new Date(1782925200000); [d.toString(), d.toDateString(), d.toTimeString(), d.toISOString(), d.toUTCString(), d.toGMTString(), d.toJSON()]
let d = new Date(NaN); [d.toString(), d.toDateString(), d.toTimeString(), d.toUTCString(), d.toJSON(), d.toLocaleString(), d.toLocaleDateString(), d.toLocaleTimeString()]
new Date(NaN).toISOString()
[new Date(8.64e15).toISOString(), new Date(-8.64e15).toISOString(), new Date(8.64e15 + 1).getTime(), new Date(-1e15).toString(), new Date(-62198755200000).toString(), new Date(-62198755200000).toUTCString(), new Date(-62198755200000).toISOString()]
["2026-12-24T03:04:05", "1970-01-01T00:00:00Z", "-000001-05-05T13:00", "+012345-05-05T12:00", "0000-01-01T00:00", "2026-07-01T12:30:09"].map((s) => { const d = new Date(s); return [d.toLocaleString(), d.toLocaleDateString(), d.toLocaleTimeString()] })
new Date(0).toLocaleString("en-US")
["2026", "2026-02", "2026-02-03", "2026-02-03T04:05", "2026-02-03T04:05Z", "2026-02-03T04:05:06.789+01:30", "2026-02-30", "2026-13", "Thu, 24 Dec 2026 03:04:05 GMT", "Dec 24, 2026", "24 Dec 2026 3:04 pm", "12/24/2026", "Thu Dec 24 2026 03:04:05 GMT+0100 (CET)", "hello", "", "2026-02-03 04:05", "1 Jan 49", "1 Jan 50", "2026-02-03T24:00", "2026-02-03T24:01"].map((s) => Date.parse(s))
[Date.parse(), Date.parse(5), Date.parse("あ"), Date.parse(new Date(1000)), Date.parse({ toString() { return "2026" } })]
Date.parse(Symbol())
[Date.UTC(), Date.UTC(2026), Date.UTC(99), Date.UTC(100), Date.UTC(2026, 1), Date.UTC(2026, 1, 31), Date.UTC(2026, 1, 3, 4, 5, 6, 7), Date.UTC(2026, 1, 3, 4, 5, 6, 7, 8), Date.UTC(2026, NaN), Date.UTC(275760, 8, 13), Date.UTC(275760, 8, 13, 0, 0, 0, 1), Date.UTC(-1, 0), Date.UTC(1.9, 1.9, 1.9)]
let log = []; const n = (k) => ({ valueOf() { log.push(k); return k } }); Date.UTC(n(1), n(2), n(3), n(4), n(5), n(6), n(7), n(8)); log
let log = []; const n = (k) => ({ valueOf() { log.push(k); return k } }); new Date(n(1), n(2), n(3), n(4), n(5), n(6), n(7), n(8)); log
Date.UTC(1n)
[new Date(5).getTime(), new Date("5").getTime(), new Date(new Date(7)).getTime(), new Date(true).getTime(), new Date(null).getTime(), new Date(undefined).getTime(), new Date([2026]).getTime(), new Date(1.9).getTime(), new Date(-1.9).getTime(), Object.is(new Date(-0).getTime(), 0)]
new Date(new Date(3), 1).getTime()
new Date(Symbol())
new Date(1n)
[new Date(99, 0).getFullYear(), new Date(100, 0).getFullYear(), new Date(-1, 0).getFullYear(), new Date(2026, 14).getMonth(), new Date(2026, 0, 0).getDate(), new Date(2026, 2, 29, 2, 30).toString(), new Date(2026, 9, 25, 2, 30).toString(), new Date(NaN, 1).getTime(), new Date(Infinity, 1).getTime()]
typeof Date() + typeof new Date() + (Date().length > 30) + (Math.abs(Date.now() - new Date().getTime()) < 5000)
let d = new Date(2026, 0, 31, 1, 2, 3, 4); [d.setMonth(1), d.setMonth(5, 6), d.setDate(40), d.setDate(0), d.setFullYear(2020), d.setFullYear(2021, 1), d.setFullYear(2021, 1, 28), d.setHours(5), d.setHours(5, 6), d.setHours(5, 6, 7), d.setHours(5, 6, 7, 8), d.setMinutes(1), d.setMinutes(1, 2), d.setMinutes(1, 2, 3), d.setSeconds(70), d.setSeconds(5, 6), d.setMilliseconds(1500), d.setYear(95), d.setYear(2005), d.setTime(5.5)]
let d = new Date(Date.UTC(2026, 0, 31, 1, 2, 3, 4)); [d.setUTCMonth(1), d.setUTCMonth(5, 6), d.setUTCDate(40), d.setUTCDate(0), d.setUTCFullYear(2020), d.setUTCFullYear(2021, 1), d.setUTCFullYear(2021, 1, 28), d.setUTCHours(5), d.setUTCHours(5, 6), d.setUTCHours(5, 6, 7), d.setUTCHours(5, 6, 7, 8), d.setUTCMinutes(1), d.setUTCMinutes(1, 2), d.setUTCMinutes(1, 2, 3), d.setUTCSeconds(70), d.setUTCSeconds(5, 6), d.setUTCMilliseconds(1500)]
let d = new Date(5); [d.setMonth(), d.getTime(), d.setMonth(1), d.setFullYear(2020), d.getTime()]
let d = new Date(NaN); [d.setFullYear(2020), d.toISOString(), d.setTime(NaN), d.setUTCFullYear(2020), d.setTime("x"), d.setYear(5), d.setTime(-0)]
let d = new Date(5); d.setFullYear(2020, undefined)
let d = new Date(5); [d.setTime(8.64e15 + 1), d.getTime(), d.setTime(1e3), d.setMilliseconds(8.64e15)]
let log = []; const n = (k) => ({ valueOf() { log.push(k); return k } }); new Date(NaN).setHours(n(1), n(2), n(3), n(4), n(5)); log
let d = new Date(0); d.setDate({ valueOf() { d.setTime(1e12); return 5 } }); d.getTime()
let d = new Date(1711846799000); [d.getHours(), d.getTimezoneOffset(), d.setMinutes(120), d.getHours(), d.getTimezoneOffset()]
Date.prototype.getTime.call({})
Date.prototype.getHours.call(1)
Date.prototype.setHours.call({}, 1)
Date.prototype.toString.call({})
Date.prototype.toISOString.call("a")
Date.prototype.getYear.call([])
Date.prototype.valueOf.call(undefined)
let o = { toISOString() { return "iso" } }; Date.prototype.toJSON.call(o)
Date.prototype.toJSON.call({ toISOString: 1 })
Date.prototype.toJSON.call({ valueOf() { return Infinity }, toISOString: 1 })
Date.prototype.toJSON.call(undefined)
JSON.stringify({ d: new Date(0), e: new Date(NaN) })
let d = new Date(0); [d + 1, d - 1, `${d}`, d[Symbol.toPrimitive]("number"), d[Symbol.toPrimitive]("string"), d[Symbol.toPrimitive]("default")]
new Date(0)[Symbol.toPrimitive]("x")
new Date(0)[Symbol.toPrimitive]()
Date.prototype[Symbol.toPrimitive].call(1, "number")
Date.prototype[Symbol.toPrimitive].call({ valueOf() { return 1 }, toString() { return "s" } }, "string")
Object.getOwnPropertyNames(Date)
Object.getOwnPropertyNames(Date.prototype).filter((n) => n !== "toTemporalInstant")
[Date.length, Date.UTC.length, Date.prototype.setHours.length, Date.prototype.setUTCFullYear.length, Date.prototype[Symbol.toPrimitive].name, Date.prototype.toJSON.length, Date.prototype.toGMTString === Date.prototype.toUTCString]
Object.prototype.toString.call(new Date(0)) + Object.prototype.toString.call(Date.prototype)
let d = new Date(0); d.x = 1; [d.x, d instanceof Date, Object.keys(d)]
