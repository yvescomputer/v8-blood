# V8 in Blood: architecture contract

Status: normative. Reference source: [V8](https://github.com/v8/v8) at commit 9fc97780 (here in `~/Projects/v8-blood-refs/v8`). Port V8's algorithms and
structure; depart from it only where this file says so or Blood forces it, and record each departure in `docs/DEPARTURES.md`.
Blood 0.0.22. Reference: `~/Projects/v8-blood-refs/blood/docs/guide`, `.../skills/blood`, `blood guide <topic>`.

## Proven by probe (2026-12-24)
mmap+mprotect RX code runs through `@indirect` extern fns; `@c_fn` functions are callable from generated code and can
re-enter it by nesting `provide { std.Unsafe } { provide { Sys } { .. } }`; raw u64 load/store through
`std.ffi.Ptr/MutPtr` in a `match`-dispatched loop runs ~1.2G ops/s; `f64.to_bits` / `std.f64.from_bits` work.

## Layout of the repo
One package `v8`. `src/<v8 dir>/` mirrors V8's `src/`; namespace `v8.<dir>`, with one exception: the runtime core
(`src/execution`, `src/heap`, `src/objects`, `src/base/memory.blood`) is the single namespace `v8`, because Blood has no
imports or type aliases and dispatches methods only from a type's home namespace. So it is `v8.Val`, `v8.Iso`,
`v8.JsThrow`, `v8.Rt` (the effect bundle `{ std.Unsafe, v8.Sys }`), and later stages call `v8.object_get(iso, ...)`. Tests sit beside code in `*_tests.blood`.
Every ported file starts with `/// Port of V8 src/<path>[, src/<path>...]`. No C, C++ or other-language engine code.

## Values (no pointer compression, 64-bit)
- `v8.Val` = `@repr(transparent) @derive(Copy, Eq)` over u64. Smi: low 32 bits zero, signed 32-bit payload in the
  high half. Heap object: address | 1. A `Val` never has bit 1 set.
- `v8.MaybeVal` is a slot that may be weak: Smi, strong (`01`), weak (`11`), or cleared (exactly 3). It only comes from
  maybe-weak accessors, and turns into a `Val` through `get_heap_object` / `is_cleared`.
- Heap objects are 8-byte aligned, word 0 is the tagged Map. Doubles outside Smi range, and -0, are HeapNumbers.
- `Undefined, Null, True, False, TheHole, Exception, ...` are Oddball/Hole objects in the read-only root table.

## Isolate
`v8.Iso` = Copy wrapper over the address of an mmap'd block (roots table, builtin entry table, pending exception and message,
heap state, register-stack bounds, native stack limit). It is passed explicitly as the first parameter. No global state. An
isolate is used only on the thread that entered it; entering records that thread's real stack start.
- Both stacks are checked: `v8.stack_check(iso)` (native, throws RangeError) in every natively recursive function and every
  builtin that can call JS, and the register-stack limit on every JS frame push. Heap-free code (parser, regexp compiler)
  takes the limit as a parameter and reports `kStackOverflow` itself.
- A Blood trap kills the isolate. An embedder entry point returns its status separately from its value, since 0 is Smi 0.

## Heap and rooting
- Mark-sweep, non-moving, V8's 24 segregated free lists, in 256 KiB pages plus a large-object space. One reserved address
  region per isolate, so address -> page is arithmetic; page headers and mark bitmaps are side tables, never in the page.
- Generational by sticky mark bits: a minor GC keeps the marks, so marked = old, and traces from roots plus the remembered
  set. The pinned V8 only has a copying scavenger, which conservative pinning defeats. No compaction.
- Pages are iterable at every point where a GC can start: gap-free objects, FreeSpace or fillers, each with a valid map. A
  caller of a raw allocator writes the map and every tagged field before the next allocation. Trimming leaves fillers.
- The native stack is scanned CONSERVATIVELY (V8 has the same mode), from a stub that spills callee-saved registers up to the
  thread's stack start. So `Val`s may live in Blood locals, params and `[u64; N]` locals with no handles. They must NOT be kept
  in Blood `Vec`/`Map`/`Box` across an allocation: use a FixedArray or a registered `RootList`.
- A pointer into an object keeps it alive only if it lies in [start, end]. Do not hold a computed address outside that, and do
  not use memory an object owns off-heap, after the last use of the object: end with `v8.keep_alive(val)`.
- String characters are only viewed (`Chars.with`, below) by code that cannot allocate, internalize or call JS; re-derive after such a call. Re-read
  an object's map after any call that can run JS or transition it. Object addresses never change.
- The JS register stack is scanned precisely.
- Tagged stores into heap objects: `v8.store_field` (strong), `store_maybe_weak_field`, `store_ephemeron_key`, and
  `barrier_range` after a bulk copy. `store_init` skips the barrier, and is only for an object allocated since the last
  possible GC. JIT code emits the same barrier.
- Ephemerons run to a fixpoint, then WeakRef, WeakCell and weak slots are cleared, then dirty FinalizationRegistries are
  queued as a host task. `weak_refs_keep_during_job` is a root the microtask checkpoint clears.
- d8's `gc({execution: 'async'})` runs from the top-level loop, where the native stack is not scanned.

## Exceptions
Throwing functions are `fails { v8.JsThrow }` (unit struct); the value sits in the isolate's pending exception.
Code that swallows a throw goes through `v8.take_exception(iso)`, which rethrows termination. Handler lookup skips termination.
Fallible runtime functions return one word (`Val`, `u64`, `()`): a tuple with `fails` is returned through memory.
At `@c_fn` boundaries a throw becomes the `Exception` sentinel return value. Internal invariant failures trap.

## Execution
- Ignition: V8's register bytecode set, encodings (wide/extra-wide), accumulator, constant pool, handler table, source
  positions. JS frames live on an mmap'd register stack separate from the native stack; JS-to-JS calls do not recurse
  natively. Generators copy their frame to the heap as V8 does.
- Maps with transitions, descriptor arrays, dictionary mode, elements kinds, feedback vectors and ICs as in V8.
- Tiers: Ignition, and one optimizing compiler in `src/maglev`. `compile_optimized` (`compiler.blood`) is the way through it: `build_graph` (bytecode, feedback
  and inlining, `graph_builder*.blood`), `choose_phis` and `narrow_truncations` (representations), `number_values`, `remove_objects` (escape analysis),
  `prune_branches`, `allocate_registers`, `generate_code`, `finish_compilation`. Nodes are `J_*`, representations `JR_*`, exits `EXIT_*`.
- Registers of compiled code: RBX the frame, R13 the isolate, RAX, R10 and R11 scratch, all others are allocated. The native stack is scanned conservatively, so a
  tagged value may be in any register or slot. Everything a collection must not free otherwise is in the code's list of objects.
- Compiled code calls two kinds of functions: helpers in Blood (`JH_*`, `runtime_helpers.blood`, C calling convention, may collect and throw), and stubs in machine
  code (`STUB_*`, `stubs.blood`, made once for an isolate; they call nothing and leave what is unusual to a helper).
- `python3 tools/compiler/run.py` runs `tools/compiler/samples` in six modes, among them code after one call, checks that the interpreter agrees, and collections all the
  time. A new optimization gets a sample there with node's output.

## Interfaces of stage 2
Several tracks build on these. Extend them in your own files; change their meaning only together with everybody who uses them.

**Bytecodes** (`src/interpreter`). `BC_*` numbers, `bc_*` queries, `OperandType`, `ACC_USE_*`, `INTRINSIC_*` and `RT_*` (runtime ids) are V8's. Lists that come from V8's
macros are generated by `tools/interpreter`, `tools/parsing` and `tools/flags`; do not edit them. `Register`, `RegisterList`,
`BytecodeArrayIterator`, `decode_bytecode`. Operators of runtime functions and feedback are `OP_*` (`src/common/operation.blood`).

**Register stack and frames** (`src/execution/frame_constants.blood`). The stack grows down from `ISO_REGISTERS_BASE`; `ISO_REGISTERS_TOP` is the lowest word in
use, and the collector marks every word from there up, so each must be a `Val`, a Smi or an aligned address. `ISO_FRAME` is the innermost frame pointer.

| at `fp` | | at `fp` | |
|---|---|---|---|
| +16 + 8i | argument i; 0 is the receiver | -24 | argument count without the receiver, as a Smi |
| +8 | how to return: a Smi of `FRAME_FROM_JS`, `FRAME_CONSTRUCT`, `FRAME_BUILTIN` | -32 | bytecode array; of a builtin `new.target` |
| 0 | the caller's `fp` | -40 | bytecode offset, as a Smi |
| -8 | context | -48 | feedback vector |
| -16 | function | -56 - 8i | register i |

Registers have V8's operand encoding, so `Register` is an offset from `fp`, also for parameters.

**Calls** (`src/execution/call.blood`). `call(iso, f, this, args)?` and `construct(iso, f, args, new_target)?` go from Blood into JavaScript. A bytecode function is run by
the hook of `set_call_hook(iso, address)`, a C function `(iso, args, argc) -> Val`: `args` is the address of the receiver and the top of the register
stack; missing arguments up to the formal count are there as undefined (not for `DONT_ADAPT_ARGUMENTS`); the function is in `ISO_CALL_TARGET`, new.target in
`ISO_NEW_TARGET`, its context in `R_CURRENT_CONTEXT`. The hook makes its frame at `fp = args - 16`. The caller of the hook restores stack, frame and context.
It returns the `R_EXCEPTION` sentinel for a throw.

**Builtins** (`src/builtins`). A builtin is a Blood function, and a closure at the place that installs it makes the C entry:
```blood
pub fn install_array_builtins(iso: Iso, native: Val, global: Val) needs { Rt } {
    let e = entry_id()
    let _ = install_function(iso, proto, "forEach", Sys.entry(e, |i, a| js(i, try array_for_each(i, a))), 1, false)
}
fn array_for_each(iso: Iso, a: Args) -> Val needs { Rt } fails { JsThrow } { .. }
```
- The closure must not capture anything. `js` turns a throw into the sentinel. `a.receiver()`, `a.arg(iso, i)` (undefined if missing), `a.count()`, `a.rest(i)`,
  `a.target()`, `a.new_target()`, `a.is_construct(iso)`. The last arguments of `install_function` are `length` and whether V8 adapts the arguments
  (true for `TFJ` builtins with a fixed count, false for `CPP` and `kDontAdaptArgumentsSentinel`).
- `set_builtin_code(iso, f, entry)` gives code to a constructor that the bootstrapper made. Throw with `type_error<T>(iso, .Template, [args])?`.
  `to_this_value`, `require_object_coercible` and `throw_called_non_callable` have V8's messages.
- One file per area, `builtins_<area>.blood`, with one `install_<area>_builtins(iso, native, global)`. `builtins.blood` calls all of them, in the order in which V8's
  `InitializeGlobal` needs them, and nobody else edits it. A big area adds files `builtins_<area>_<part>.blood` and calls them from its own install function.
- Every area has its file already. Examples to copy: `builtins_object.blood` (method), `builtins_symbol.blood` (getter), `builtins_boolean.blood` (constructor),
  `builtins_array.blood` (callback). `builtins_tests.blood` calls them natively.

**Runtime functions** (`src/runtime`). The same scheme for `%Name` and `CallRuntime`: one file and `install_<area>_runtime(iso)` per area, listed in `runtime.blood`.
`fn runtime_x(iso: Iso, a: RuntimeArgs) -> Val needs { Rt } fails { JsThrow }`, with `a.arg(i)` and `a.smi(i)`, is set with
`set_runtime_function(iso, RT_X, Sys.runtime_entry(e, |i, move a| js(i, try runtime_x(i, a))))`. The interpreter calls `run_runtime_function(iso, id, address, n)`,
Blood code `call_runtime(iso, id, args)`. Pairs return their second value through `runtime_pair` and `ISO_SECOND_RESULT`. An id that nobody set traps with
"unimplemented: the runtime function %Name".

**Flags** (`src/flags`). `flag(iso, FLAG_SPARKPLUG)`, `flag_int`, `flag_float`, `flag_maybe`, `flag_text`, `set_flag`; all of V8's names, defaults and implications for x64 release
builds. Each isolate has its own. `new_isolate_with_flags(args)` reads a command line.

**Memory as slices** (`src/base/views.blood`). `flat_chars(s).with(|bytes| .., |units| ..)` runs one of two bodies on the characters of a flat string, `with_digits(b, |digits| ..)`
on a BigInt; `with_bytes`, `with_units`, `with_words` and their `_mut` forms take an address. Generic slice functions (numbers, strings, regexp, BigInt) work on
the heap this way without a copy. The body must not allocate on the JS heap, internalize, or call JavaScript; the compiler refuses a body that lets the slice escape. Follow it with
`keep_alive`. A body that can fail returns `try f(s)`. Two bodies cannot both change the same variable: write
`if c.one_byte { with_bytes(c.addr, c.len, ..) } else { with_units(c.addr, c.len, ..) }` then.

**BigInts and the parser's strings.** `bigint_add` and the other operators, `bigint_binary_operation(iso, OP_*, x, y)`, conversions (`src/objects/bigint.blood`,
`bigint_object.blood`). `new_ast_string_table`, `ast_string(iso, table, strings, id)`, `ast_cons_string`, `bigint_from_literal` (`src/ast/ast_heap_strings.blood`): the
table is a FixedArray by `StringId`; keep it in a local.

## Front end (independent of the heap)
- `v8.parsing` turns source (`view [u16]` or Latin-1 `view [u8]`) into `v8.ast.Ast`: nodes in `Vec`s addressed by u32 ids,
  strings interned in an `AstStrings` table of u32 ids. No `Val` anywhere. Scope analysis and preparser included.
- Errors are V8's message templates (`src/common/message-template.h`) with positions, so error text matches V8.
- `v8.regexp`, `v8.bigint`, `v8.numbers` and `v8.codegen` (assembler) work on plain slices and Blood types, no `Val`.

## Code rules
- `std.Map` has a predictable hash: use `std.SecureMap` for keys that scripts control.
- `@overflow(wrap)` only where JS or V8 semantics wrap. Do not silence traps to get a test green.
- Accessors on hot paths are `@inline(always)` (`@inline` is a hint); slow halves are `@cold`.
- No function over ~500 statements; the interpreter loop stays under ~2000 lines, with Wide and ExtraWide in their own
  functions and only fast paths in its arms. Constant tables over 10,000 rows become parallel scalar arrays.
- Run blood under `ulimit -s 65536`. The d8 for running JavaScript, suites and timings is built with `python3 tools/build/release.py --pgo -o out/d8`; a
  plain `blood build` gives a program that is about 10 times slower. Heap, objects, builtins and interpreter tests must pass
  both in `blood test` and `blood test --release`, and under GC stress with the verifier on, before a file is `done`.
- No stubs that pretend: unimplemented paths trap with `unimplemented: <what>` and are listed as such in the ledger.
- `docs/LEDGER.tsv` tracks every V8 source file: `path lines status blood_file note`; status is
  `todo | partial | done | n/a`. `done` means every behaviour of the file is ported and tested.

## Oracles
Local Node 26 (real V8) for differential tests; test262 at `~/Projects/v8-blood-refs/test262`; V8's own
`test/mjsunit` and `test/cctest` in the reference clone.
