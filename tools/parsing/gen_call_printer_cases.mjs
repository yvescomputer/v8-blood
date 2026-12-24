// Writes src/ast/call_printer_tests.blood: what the V8 of Node says about failing calls, iterations and destructurings.
// Usage: node tools/parsing/gen_call_printer_cases.mjs <repo root>
import fs from 'node:fs';
import vm from 'node:vm';
const sources = `
var a; a()|var a = {}; a.b()|var a = {b: {}}; a.b.c(1, 2)|var a = {}; a['b']()|var a = {}; a[1]()|var a = {}, i = 3; a[i + 1]()|var a = {}; a.b?.c.d()
var a = {b: {}}; a?.b.c()|var a = {b: {}}; a.b?.['c']()|var a = {b: () => 1}; a.b()()|var a = {b: () => ({})}; a.b(1, 'x').c()|(1)()|'x'()|null()|true()|void 0()|(1, 2)()|(function() {})()()
(() => 1)()()|new (class A {})().x()|var x = 1; new x|var x = 1; new x(1)|var x = {}; new x.y()|var x = {}; new x.y.z()|var x = {}; new (x.y)(1)|new (() => 1)|var x = {}; (x.y || x.z)()|var x = {}; (x ? x.y : 1)()
var x = {}; (x.y, x.z)()|var x = {}; (x.y = 1)()|var x = 1; (x++)()|var x = 1; (-x)()|var x = 1; (!x)()|var x = 1; (typeof x)()|var x = 1; (x + 1)()|var x = 1; (x + 1 + 2)()|var x = 1; (x == 1)()|(\`a\`)()|var x = 1; (\`a\${x}b\`)()
([1, 2])()|({a: 1})()|(/a/)()|var x = {}; x.y\`a\`|var x = 1; x\`a\${1}\`|this.foo()|(function() { this.foo() })()|(function() { 'use strict'; let q = 1; q() })()|(function() { new.target() })()
class A { m() { super.x() } }; new A().m()|class A { static #p = 1; static m() { A.#p() } }; A.m()|class A extends Object { constructor() { super(); this.z() } }; new A
var x = 1; for (var y of x);|for (const y of 1);|for (const y of {}.z);|var x = {}; for (const y of x.a.b);|var x = () => 1; for (const y of x());|var x = {f() {}}; for (const y of x.f(1));|for (const [a] of [1]);
var [a] = 1|var [a] = {}|var x = 1; var [a] = x|var x = {}; var [a] = x.y|var x = () => 1; var [a] = x()|var a; [a] = 1|var x, a; [a] = x|let [[a]] = [1]|(([a]) => 1)(1)|(function([a]) {})()|(function({a}) {})()|(({a}) => 1)()|(({a: {b}}) => 1)({})
var {a} = undefined|var {a} = null|var x; var {a} = x|var x = {}; var {a} = x.y|var x = {}; var {a: {b}} = x|var x; var {[1 + 1]: a} = x|var x, a; ({a} = x)|var x, a; ({a: a.b} = x)|var x; var {} = x|var x; var {...r} = x|var x; var {'q r': a} = x|var x; var {1: a} = x
var x = 1; [...x]|var x = {}; [...x.y]|var x = () => 1; [...x()]|[...1]|var x = 1; [0, ...x, 2]|new Map(1)|new Set(5)|function* g() { yield* 1 }; g().next()|function* g() { var x = {}; yield* x.y }; g().next()|function* g() { yield* f(); function f() {} }; g().next()
var x = {}; x.y(...[1])|var x = 1; x(...[1], 2)|var x = {}; new x.y(...[1])|var x = {}; x.y(1, ...[2], 3)|var x = {}; x.y(...[1], ...[2])|var x = {}; delete x.y()|var x = {}; if (x.y()) ;|var x = {}; while (x.q()) ;|var x = {}; switch (x.q()) {}|var x = {}; throw x.q()
var x = {}; ({a: x.q()})|var x = {}; [1, x.q()]|var x = {}; 1 + x.q()|var x = {}; x.y.z = x.q()|var x = {}; x.a = x.q()|var x = {}; 1 + 2 + x.q()|var x = {}; 1 || 0 || x.q() ; 0 || x.q()|var x = {}; \`\${x.q()}\`|var x = {}; try { x.q() } finally {}|var x = {}; with (x) x.q()
var x = {}; for (x.q();;) ;|var x = {}; for (;x.q();) ;|var x = {}; do ; while (x.q())|var x = {}; for (let i in x.q()) ;|class A { x = B.q() }; var B = {}; new A|class A { static x = this.q() }|class A { static { this.q() } }|class A extends x.q() {}; var x|var x = {}; class A extends x.q() {}
var x = {}; x.async(async () => 1)|var x = {}; ({get a() { return x.q() }}).a|var x = {}; ({[x.q()]: 1})|var x = {y: {}}; x.y[Symbol.iterator]()|var x = {y: {}}; x.y[x.z]()|var x = {}; x?.y?.()?.z()|var x = {}; x.y.call|var x = {}; (async () => 1)().x()|import.meta|var x = 1; x?.()
var \\u0061bc; abc()|var ü = {}; ü.ö()|var x = {}; x['a b']()|var x = {}; x['a"b']()|var x = {}; x[1.5]()|var x = {}; x[1n]()|var x = {}; x[null]()|var x = {}; x[undefined]()|var x = {}; x[true]()|JSON.foo(1, a => 1, function f() {}, class C {})
eval(1)()|var x = {}; x.y(...[1])(2)|var a = [1]; a[0](...a)|%IsBeingInterpreted()()|var x = {}; (await_ => x.q())()|var f = 1; f(f(1))|var o = {}; o.a(o.b())|var o = {f() { return 1 }}; o.f().g.h()|({}).x?.y.z(), ({}).x.y()
`.trim().split(/[\n|](?!\| )(?<!\|\|)/).map((s) => s.trim()).filter(Boolean);
const shapes = [
  [/^(.*) is not a function or its return value is not async iterable$/s, 'CallAndAsyncIterator'], [/^(.*) is not a function or its return value is not iterable$/s, 'CallAndNormalIterator'],
  [/^(.*) is not async iterable$/s, 'AsyncIterator'], [/^(.*) is not iterable$/s, 'NormalIterator'], [/^(.*) is not (?:a function|a constructor)$/s, 'None'],
  [/^Cannot destructure property '(.*)' of '(.*)' as it is (?:undefined|null)\.$/s, 'property'], [/^Cannot destructure '(.*)' as it is (?:undefined|null)\.$/s, 'None'],
];
const quote = (s) => `"${s.replace(/[\\"$]/g, (c) => (c === '$' ? '$$' : `\\${c}`))}"`;
const rows = [], skipped = [];
for (const source of sources) {
  let position = -1, message;
  const old = Error.prepareStackTrace;
  // `callSite` has the position that V8 renders the call at.
  const context = vm.createContext({});
  vm.runInContext('Error.prepareStackTrace = (e, s) => ({position: s[0].getPosition(), script: s[0].getScriptNameOrSourceURL()})', context);
  try { new vm.Script(source, {filename: 'case.js'}).runInContext(context); } catch (e) { if (e.stack?.script === 'case.js') position = e.stack.position; message = e.message; }
  Error.prepareStackTrace = old;
  const shape = shapes.find(([r]) => r.test(message ?? ''));
  if (position < 0 || !shape) { skipped.push(`${source}  =>  ${message}`); continue; }
  const m = shape[0].exec(message);
  rows.push(shape[1] === 'property' ? [source, position, m[2], 'None', /^\d/.test(m[1]) ? '' : m[1]] : [source, position, m[1], shape[1], '']);
}
fs.writeFileSync(`${process.argv[2]}/src/ast/call_printer_tests.blood`, `/// Generated by tools/parsing/gen_call_printer_cases.mjs from the errors of Node ${process.version} (V8 ${process.versions.v8}).
namespace v8.ast

struct CallCase { source: str, position: i32, text: str, hint: ErrorHint, property: str }

fn call_case(source: str, position: i32, text: str, hint: ErrorHint, property: str) -> CallCase {
    CallCase { source: source.clone(), position, text: text.clone(), hint, property: property.clone() }
}

/// The innermost function around the position: V8 parses the function that failed and gives that to the printer.
fn function_at(a: Ast, program: NodeId, position: i32) -> NodeId {
    let best = program
    let size: i32 = 0x7FFFFFFF
    for i in 0..a.nodes.len() {
        if a.nodes[i].kind is .FunctionLiteral { index } {
            let s = a.functions[index.to_u64()].scope.ix()
            let (start, end) = (a.scopes[s].start_position, a.scopes[s].end_position)
            if start <= position && position < end && end - start < size {
                best = NodeId { raw: i.to_u32() }
                size = end - start
            }
        }
    }
    best
}

test "failing calls, iterations and destructurings are rendered as in V8" {
    let cases: Vec<CallCase> = [
${rows.map(([s, p, t, h, d]) => `        call_case(${quote(s)}, ${p}, ${quote(t)}, .${h}, ${quote(d)}),`).join('\n')}
    ]
    let wrong: u64 = 0
    for c in cases {
        let flags = v8.parsing.UnoptimizedCompileFlags.for_toplevel_compile(.Sloppy, false, false, false)
        flags.allow_natives_syntax = true
        let p = v8.parsing.Parser.new(Ast.new(1), v8.parsing.CharStream.of_utf8(std.bytes.of_str(c.source)), flags)
        p.parse_program([], 0)
        let printer = p.ast.print_call(function_at(p.ast, p.literal, c.position), c.position, true, false)
        let text = std.text.from_utf8_slice(v8.strings.utf16_to_utf8(printer.text(), true).view_of()) ?? "?"
        // BuildDefaultCallSite: V8 describes the value when the printer finds nothing.
        if text == "" { text = "undefined" }
        let property = ""
        if printer.destructuring_prop >= 0 {
            let key = p.ast.object_properties[printer.destructuring_prop.to_u64()].key
            if p.ast.nodes[key.ix()].kind is .Literal { value: .String { value } } { property = p.ast.strings.to_str(value) }
        }
        if text != c.text || printer.error_hint() != c.hint || (c.property != "" && property != c.property) {
            wrong += 1
            dbg("\${c.source} at \${c.position}: '$text' '$property' and not '\${c.text}' '\${c.property}'")
        }
    }
    assert wrong == 0
}
`);
console.log(`${rows.length} cases; without an error that has a call site:\n${skipped.join('\n')}`);
