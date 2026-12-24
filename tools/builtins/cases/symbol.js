// One program per line; its value is compared with Node.
Symbol().toString()
Symbol("a").toString() + Symbol(undefined).toString() + Symbol(null).toString()
new Symbol()
typeof Symbol("x")
Symbol(Symbol("a"))
[Symbol("a").description, Symbol().description, Symbol("").description]
Symbol.for("a") === Symbol.for("a")
Symbol.for("a") === Symbol("a")
Symbol.for().toString()
[Symbol.keyFor(Symbol.for("k")), Symbol.keyFor(Symbol("k")), Symbol.keyFor(Symbol.iterator)]
Symbol.keyFor("a")
Symbol.keyFor({})
Symbol.for(Symbol("a"))
Symbol.prototype.toString.call("a")
Symbol.prototype.toString.call({})
Symbol.prototype.valueOf.call({})
typeof Symbol.prototype.valueOf.call(Object(Symbol("a")))
Symbol.prototype[Symbol.toPrimitive].call(1)
Object(Symbol("q")).toString()
let s = Symbol("q"); Object(s) == s
let s = Symbol("q"); Object(s) === s
Object.getOwnPropertyDescriptor(Symbol.prototype, "description").get.call("a")
Object.getOwnPropertyDescriptor(Symbol.prototype, "description").get.name
Object.getOwnPropertyDescriptor(Symbol.prototype, Symbol.toStringTag)
Object.getOwnPropertyDescriptor(Symbol.prototype, Symbol.toPrimitive).writable
Object.getOwnPropertyDescriptor(Symbol, "iterator")
Object.prototype.toString.call(Symbol())
Reflect.ownKeys(Symbol.prototype)
[Symbol.length, Symbol.name, Symbol.for.length, Symbol.keyFor.length, Symbol.prototype[Symbol.toPrimitive].name, Symbol.prototype[Symbol.toPrimitive].length]
[Symbol.iterator, Symbol.asyncIterator, Symbol.hasInstance, Symbol.isConcatSpreadable, Symbol.match, Symbol.matchAll, Symbol.replace, Symbol.search, Symbol.species, Symbol.split, Symbol.toPrimitive, Symbol.toStringTag, Symbol.unscopables]
Symbol("a") + ""
+Symbol("a")
`${Symbol("a")}`
let o = {}; let a = Symbol("a"); o[a] = 1; o.b = 2; [Object.keys(o), Object.getOwnPropertySymbols(o).length, JSON.stringify(o)]
