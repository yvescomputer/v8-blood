// One program per line; its value is compared with Node.
/a/.exec("bab")
/a/.exec("b")
/(a)|(b)/.exec("b")
/(?<y>\d{4})-(?<m>\d\d)/.exec("on 2024-05")
/(?<y>\d{4})-(?<m>\d\d)/.exec("on 2024-05").groups.y
Object.getPrototypeOf(/(?<y>a)/.exec("a").groups)
/(?:(?<x>a)|(?<x>b))/.exec("b")
/a(b)?(c)/d.exec("xac")
/(?<q>b)(z)?/d.exec("ab").indices
/b/d.exec("ab").indices.groups
let r = /a/g; [r.lastIndex, r.exec("aXa").index, r.lastIndex, r.exec("aXa").index, r.lastIndex, r.exec("aXa"), r.lastIndex]
let r = /a/y; [r.test("ba"), r.lastIndex, r.test("ab"), r.lastIndex, r.test("ab"), r.lastIndex]
let r = /a/; r.lastIndex = 5; [r.test("a"), r.lastIndex]
let r = /a/g; r.lastIndex = 5; [r.test("a"), r.lastIndex]
let r = /a/g; r.lastIndex = -1; [r.test("a"), r.lastIndex]
let r = /a/g; r.lastIndex = "1"; [r.exec("aa").index, r.lastIndex]
let r = /a/g; r.lastIndex = { valueOf() { return 1 } }; [r.exec("aa").index, r.lastIndex]
let r = /a/g; r.lastIndex = 4294967296; [r.exec("aa"), r.lastIndex]
/a/.exec()
/undefined/.exec()
RegExp.prototype.exec.call({}, "a")
RegExp.prototype.test.call(1, "a")
RegExp.prototype.test.call({ exec() { return {} } }, "a")
RegExp.prototype.test.call({ exec() { return null } }, "a")
RegExp.prototype.test.call({ exec() { return 1 } }, "a")
RegExp.prototype.test.call({ exec: 1 }, "a")
[/a/dgimsuy.flags, /a/v.flags, new RegExp("a", "yg").flags]
[/a/g.global, /a/.global, /a/i.ignoreCase, /a/m.multiline, /a/s.dotAll, /a/u.unicode, /a/v.unicodeSets, /a/y.sticky, /a/d.hasIndices]
RegExp.prototype.global
Object.getOwnPropertyDescriptor(RegExp.prototype, "global").get.call({})
Object.getOwnPropertyDescriptor(RegExp.prototype, "source").get.call({})
Object.getOwnPropertyDescriptor(RegExp.prototype, "flags").get.call(1)
Object.getOwnPropertyDescriptor(RegExp.prototype, "flags").get.call({ global: 1, sticky: "x", unicode: 0 })
let log = ""; let o = { get hasIndices() { log += "d" }, get global() { log += "g" }, get ignoreCase() { log += "i" }, get multiline() { log += "m" }, get dotAll() { log += "s" }, get unicode() { log += "u" }, get unicodeSets() { log += "v" }, get sticky() { log += "y" } }; Object.getOwnPropertyDescriptor(RegExp.prototype, "flags").get.call(o); log
RegExp.prototype.source + RegExp.prototype.flags + RegExp.prototype.toString()
new RegExp("a/b[/]\n\\/").source
new RegExp("").source + new RegExp("\u2028\r").source
String(new RegExp("/", "g"))
new RegExp()
new RegExp(undefined, undefined)
new RegExp(null)
new RegExp("a", "gg")
new RegExp("a", "uv")
new RegExp("a", "x")
new RegExp("a", "gimsuyd1234")
new RegExp("(")
new RegExp("[b-a]", "g")
new RegExp("a**")
new RegExp("\\", "u")
new RegExp("(?<a>.)(?<a>.)")
new RegExp("あ(")
RegExp("a", "g") instanceof RegExp
let r = /a/g; [RegExp(r) === r, new RegExp(r) === r, RegExp(r, "i").flags, new RegExp(r).flags, new RegExp(r, "").flags]
let r = /a/g; r.constructor = 1; RegExp(r) === r
RegExp({ [Symbol.match]: true, source: "q", flags: "i", constructor: 1 })
let o = { [Symbol.match]: true, constructor: RegExp }; RegExp(o) === o
let r = /a/; r.lastIndex = 3; [r.compile("b", "g") === r, r.source, r.flags, r.lastIndex, r.test("ab")]
/a/.compile(/b/g)
/a/.compile(/b/, "g")
RegExp.prototype.compile.call({}, "a")
RegExp.prototype.toString.call({ source: "a", flags: "b" })
RegExp.prototype.toString.call(1)
/a/ + ""
"aBc".match(/b/i)
"abcabc".match(/b./g)
"abc".match(/x/g)
"aaa".match(/a*?/g)
"😀😀".match(/(?:)/g).length + "😀😀".match(/(?:)/gu).length
"あbあ".match(/あ/g)
"test test".match(/test/g)
let r = /a/g; r.lastIndex = 1; ["aaa".match(r), r.lastIndex]
RegExp.prototype[Symbol.match].call({ flags: "g", exec() { return this.n-- > 0 ? [""] : null }, n: 2, lastIndex: 9 }, "abc")
RegExp.prototype[Symbol.match].call(1, "a")
/a/[Symbol.match]("cba").index
"abcb".search(/b/g)
let r = /b/g; r.lastIndex = 3; ["abcb".search(r), r.lastIndex]
let r = /b/y; ["abcb".search(r), r.lastIndex]
RegExp.prototype[Symbol.search].call({ exec() { return { index: 7 } }, lastIndex: 5 }, "a")
RegExp.prototype[Symbol.search].call(undefined, "a")
"a1b2c".split(/\d/)
"a1b2c".split(/(\d)/)
"a1b2c".split(/(\d)|(x)/, 4)
"abc".split(/(?:)/)
"abc".split(/(?:)/, 2)
"😀a".split(/(?:)/)
"😀a".split(/(?:)/u)
"".split(/a/)
"".split(/(?:)/)
"abc".split(/$/)
"abc".split(/a*?/)
"abc".split(/a*/)
"aXbxc".split(/x/i, 2)
"a,b".split(/,/, 0)
"a,b,c".split(/,/, -1)
"a,b,c".split(/,/y)
"A<B>bold</B>and<CODE>coded</CODE>".split(/<(\/)?([^<>]+)>/)
"test".split(/(?:)/, -1)
let r = /b/g; r.lastIndex = 2; ["abcbd".split(r), r.lastIndex]
RegExp.prototype[Symbol.split].call({ constructor: { [Symbol.species]: function (r, f) { this.f = f; this.exec = () => null } }, flags: "g" }, "abc")
RegExp.prototype[Symbol.split].call({ constructor: 1 }, "abc")
let a = "k,l,m".split(/,/); a[0] = "z"; ["k,l,m".split(/,/), a]
"abc".replace(/b/, "[$&]")
"abcabc".replace(/b/g, "[$&]")
"abcabc".replace(/b/g, "x")
"abcabc".replace(/b/g, "")
"abcabc".replace(/x/g, "")
"abcabc".replace(/(a)(b)?/g, "$2$1$3$$$'")
"abcabc".replace(/(a)(b)/g, "$01$10$00$`")
"2024-05".replace(/(?<y>\d+)-(?<m>\d+)/, "$<m>/$<y>/$<z>/$<")
"2024-05".replace(/(\d+)-(\d+)/, "$<m>")
"abc".replace(/(b)/, (...a) => a.join("|"))
"abcb".replace(/(b)(x)?/g, (...a) => a.length + "|" + a.join("|"))
"abab".replace(/b/g, (m, i, s) => i)
"abab".replace(/(?<n>b)/g, (m, p, i, s, g) => g.n + i)
"abab".replace(/(?<n>b)/, function () { return arguments.length })
"aaa".replace(/a*?/g, "-")
"😀".replace(/(?:)/g, "-").length + "😀".replace(/(?:)/gu, "-").length
let r = /a/g; r.lastIndex = 1; ["aaa".replace(r, "b"), r.lastIndex]
let r = /a/y; r.lastIndex = 1; ["aaa".replace(r, "b"), r.lastIndex, "aaa".replace(r, () => "c"), r.lastIndex, "baa".replace(/a/y, "x")]
let r = /a/y; r.lastIndex = 4; ["aaa".replace(r, "b"), r.lastIndex]
"aaaba".replace(/a/gy, "x")
"abc".replace(/b/, () => { throw "no" })
"abc".replace(/b/g, () => undefined)
"あいあ".replace(/あ/g, "x") + "aba".replace(/a/g, "あ")
let r = /b/; r.exec = () => null; "abc".replace(r, "x")
let r = /./g; let n = 0; r.exec = function (s) { return n++ < 2 ? { index: n, 0: "q", length: 1 } : null }; "abcdef".replace(r, "[$&]")
let r = /b/; r.exec = () => ({ index: 1, 0: "b", length: 2, 1: "z", groups: { a: "A" } }); "abc".replace(r, "$1$<a>")
let r = /b/; r.exec = () => ({ index: 1, 0: "b", length: 1, groups: null }); "abc".replace(r, "x")
RegExp.prototype[Symbol.replace].call({ exec() { return null }, flags: "" }, "abc", 1)
RegExp.prototype[Symbol.replace].call(1, "abc", 1)
"abcabc".replaceAll(/b/g, "$&$&")
"abc".replaceAll(/b/, "")
[..."a1b22".matchAll(/([a-z])(\d+)/g)]
let r = /a/g; r.lastIndex = 1; [[..."aaa".matchAll(r)].length, r.lastIndex]
[..."😀".matchAll(/(?:)/gu)].map((m) => m.index)
let i = /a/[Symbol.matchAll]("aa"); [i.next(), i.next(), i.next()]
Object.prototype.toString.call(/a/[Symbol.matchAll]("a"))
/a/[Symbol.matchAll]("a").next.call({})
RegExp.prototype[Symbol.matchAll].call(1, "a")
/(a)(b)(c)?/.test("xabz"); [RegExp.$1, RegExp.$2, RegExp.$3, RegExp.$4, RegExp.lastMatch, RegExp["$&"], RegExp.lastParen, RegExp["$+"], RegExp.leftContext, RegExp["$`"], RegExp.rightContext, RegExp["$'"], RegExp.input, RegExp.$_]
/(a)(b)/.test("ab"); /x/.test("ab"); RegExp.$2
"xay".replace(/a/g, "b"); RegExp.leftContext + RegExp.rightContext
"a-b-c".split(/-/); RegExp.leftContext
"abcabd".match(/ab./g); RegExp.lastMatch + RegExp.leftContext
"zaza".match(/a/g); RegExp.leftContext
/q/.test("q"); RegExp.input = 5; [RegExp.input, RegExp.$_, RegExp.lastMatch]
RegExp.$1 = "x"; RegExp.lastMatch = "x"; RegExp.$1 === "x"
RegExp[Symbol.species] === RegExp
Object.getOwnPropertyNames(RegExp)
Object.getOwnPropertyNames(RegExp.prototype)
[RegExp.length, RegExp.name, RegExp.prototype.exec.length, RegExp.prototype[Symbol.replace].name, RegExp.prototype[Symbol.split].length]
Object.getOwnPropertyDescriptor(RegExp.prototype, "flags").get.name + Object.getOwnPropertyDescriptor(RegExp, "$1").get.name
Object.getOwnPropertyDescriptor(/a/, "lastIndex")
RegExp.escape("abc.^$*+?()[]{}|/\\-,=<>#&!%:;@~'`\" \n\t\v\f\r")
RegExp.escape("1a") + RegExp.escape("_a") + RegExp.escape("\u00a0\u2028\ufeffあ😀\ud83d")
RegExp.escape(1)
RegExp.escape("")
/[\p{L}--[a-z]]/v.test("a")
/[\p{L}--[a-z]]/v.test("A")
/^\p{Emoji}$/u.test("😀")
/(?<=a)b/.exec("ab").index + /(?<!a)b/.exec("abb").index
/\bfoo\b/i.exec("a FOO b")
/(a+)+b/.test("aaaaaaaaaaaaaaaaaaaaab")
/(?i:a)b/.test("Ab")
/a.c/s.test("a\nc") && !/a.c/.test("a\nc")
/^b/m.exec("a\nb").index
/\udf06/u.exec("\ud834\udf06")
let r = /\udf06/; r.exec("\ud834\udf06").index
let r = /./gu; r.lastIndex = 1; r.exec("\ud834\udf06").index
"a".repeat(5000).replace(/a/g, "bc").length + "ab".repeat(3000).split(/b/).length
let r = /a/; Object.defineProperty(r, "lastIndex", { value: 0, writable: false }); r.test("a")
let r = /a/g; Object.defineProperty(r, "lastIndex", { value: 0, writable: false }); r.test("a")
let r = /a/g; r.foo = 1; [r.test("ba"), r.lastIndex, "aba".replace(r, "x"), r.lastIndex, "aba".match(r)]
