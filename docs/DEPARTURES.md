# Departures from V8

## Heap
- No scavenger, no semi-spaces, no evacuation. The pinned V8 (9fc97780) has no MinorMS, only a copying scavenger. Values sit in
  Blood locals that are found by a conservative scan, so objects cannot move. The young generation is kept by sticky mark bits
  instead (Oilpan's `StickyUnmark` scheme, `heap/cppgc-internal`): a minor GC starts from roots plus remembered old objects.
- One reserved region per isolate; page metadata and mark bitmaps live in side tables indexed by page number.
- The remembered set records whole old objects (one bit in a side table plus a list), not slots.
- What survives one minor collection is old, where V8's scavenger wants two. With `--handle-weak-ref-weakly-in-minor-gc` it takes two
  here too once a script has made a `WeakRef` or a `FinalizationRegistry`, since scripts could tell the difference then.
- A minor collection sweeps the linear areas since the last one and nothing else. The young generation is 16 MB and grows to 64 MB while much survives.
- Ephemerons are iterated to a fixpoint without V8's linear fallback.
- Marking and sweeping run on the calling thread, stop-the-world. No concurrent or incremental marking, no black allocation.
- No pointer compression, sandbox, external pointer tables, read-only heap sharing or shared heap.
- The conservative scan can take a value that an earlier call left on the native stack for a live one, so one dead object more or less survives a
  collection, and which one depends on the build. Nothing piles up: the next call on the same path overwrites it. V8 has the same with
  `--conservative-stack-scanning`. `array-buffer-limit` and `weakrefs/minor-gc-two-weakrefs` of mjsunit fail for this reason in some builds.
- Builds of `release.py` have no test for null before raw loads and stores: a bug that would trap in `blood test` ends the program with SIGSEGV.

## Objects
- Instance types are numbered here, not by torque. V8's ordering constraints (string bits, receiver ranges) hold; numbers
  differ.
- Hidden classes: a descriptor array keeps its lookup table when it is trimmed to 32 entries or less, never shrinks
  physically, and a copy rebuilds the table. The type of a field whose class died reads as "None". The shared closure
  info of prototypes is not carried along. Integrity level transitions, slack tracking, deprecation, migration, field
  constness and in-place generalization follow V8.
- Elements: no left-trimming, no allocation sites (so no feedback about elements kinds), and typed array elements are
  converted through f64. All typed array constructors have one instance type. The memory of resizable buffers is allocated
  at its maximum size at once instead of being reserved and committed.
- Elements of a sealed object stay non-configurable when they become a dictionary. V8 (Node 26 too) makes them configurable
  again after `Object.defineProperty(sealed, 0, {writable: false})`, which the specification forbids.
- Strings: search is a plain scan, a young string is internalized in place, `hash_combine` and the map cache's hash are
  other functions than V8's, external strings have no finalizer, the table of the first 100 number strings is not made in
  advance, and the double string cache stores the halves of a double as Smis. A thin string stays where it is referenced, as nothing
  moves, so the keyed ICs and compiled code compare the string behind it.
- Hash tables: rehashing copies. SmallOrderedHashMap/Set and OrderedNameDictionary are left out.
- Optimized code: dependent code marks a flag in the Code object. There is no JS dispatch table (the slot is 0), no
  bytecode flushing and no bytecode wrapper object. LoadHandler has a fixed size.
- Accessors of the runtime (`length` of arrays and so on) are AccessorInfo objects that name a function by a Smi id.
- Lookups know no interceptors and no Wasm objects. Access checks compare security tokens; the only access
  check callback is the one of d8's tests.
- `Object.assign` and spread use the general path (`copy_data_properties`), not FastAssign.
- A failed store to a private member always throws. Context lookup traps where debug-evaluate's block lists would be used.
- `expected_properties` counts only what the shared function info already knows; nothing is compiled for it.

## Numbers, BigInts, dates, JSON

- **Math functions.** V8 16.2 takes sin, cos, tan, asin, acos, atan, atan2, exp, expm1, log, log1p, log2, log10,
  cbrt, sinh, cosh, tanh and pow from LLVM libc, not fdlibm; only acosh, asinh and atanh are still fdlibm's. So
  `src/third_party/llvm_libc` ports LLVM libc, on its path without fused multiply-add. All but atan and atan2 are
  correctly rounded, so the path makes no difference to their results. Node 26 has V8 14.6, from
  before that change: it differs by up to 4 units in the last place for some arguments. LLVM libc's error handling (errno, floating-point
  exceptions) and rounding modes other than to nearest are left out.
- **pow.** By default V8 calls `std::pow` of the platform's library, whose results depend on the platform. Here it is always the pow of LLVM libc, which V8
  takes with `--no-use-std-math-pow`. It can differ in the last place.
- **BigInt.** The digits are 64 bits wide; there is no 32-bit configuration. Functions take slices, and a
  `Processor` owns scratch memory and the interrupt check, a function pointer instead of `Platform`. Karatsuba's
  recursion levels own their buffers instead of sharing one.
- **String search and scanning loops** use words of 8 bytes instead of Highway's vectors, and there is no
  `V8_SIMD_ONE_BYTE_SEARCH` path. The results are the same.
- **Time zones.** `src/date/time_zone.blood` reads `/usr/share/zoneinfo` instead of asking ICU. It imitates what
  ICU does with the data: ICU uses the "rearguard" form, without negative daylight saving time, and a few zones
  count as being on daylight saving time forever (a list in the code). ICU's English zone names are a table that
  `test/numeric/gen_time_zone_names.mjs` generates from Node. What still differs:
  - Changes follow the system's version of the data, not ICU's.
  - ICU calls Africa/Windhoek "GMT+02:00" from 3 September to 24 October 2017; here it is "Central Africa Time".
  - ICU refuses `TZ=Eire` when it detects the host's zone; here it is Europe/Dublin.
- **Date strings** are always in English, as in V8. The process's time zone comes from `TZ`, then
  `/etc/localtime`; there is no `v8::Isolate::DateTimeConfigurationChangeNotification` here, only `DateCache.reset`.
- **Heap-free interfaces.** URI functions, number and BigInt parsing, JSON scanning and quoting work on slices and
  append to buffers. Whoever calls them flattens strings, throws the errors and allocates the results.
- **The hash seed** is a value that the isolate owns, not a read-only root.
- **Hashes of array indices are scrambled** (V8_ENABLE_SEEDED_ARRAY_INDEX_HASH, which V8's build leaves off). Without it the strings of consecutive
  integers fill one run of the string table, and everything else that lands there probes for hundreds of slots: 800000 different `'key' + i` took
  2 s instead of 0.5 s. The multipliers are those of the default secrets, as they are for all of the isolate's hashes. Generated code that reads the
  index out of a hash field has to undo it (`decode_default_array_index_hash`).
- **JSON.** `JSON.parse` always uses the iterative parser. The strings of preallocated numbers are made when they are first asked for.

## Strings, dates and regexps as builtins
- **Intl is not ported** (todo). `toLocaleString` and its relatives give what Node gives for en-US, for Number, BigInt and Date. They
  ignore locales and options, also invalid ones, as a V8 built without Intl does. Temporal's
  `toLocaleString` is that of a V8 built without Intl, which is `toString`. `toLocaleLowerCase` and `toLocaleUpperCase` ignore Turkish,
  Azeri and Lithuanian rules.
- **`localeCompare`** has no ICU. `src/strings/collation.blood` approximates the root collation: letters, accents, then case. Text outside Latin
  scripts is compared by code point.
- **Normalization and case mapping** use tables that `tools/strings/gen_unicode_text.py` makes from the UCD, where V8 asks ICU.
- **String builder.** `StringBuilder` doubles its buffer; V8 makes a cons string of parts. `String.prototype.replace` of one character works
  on the flat string, and names made by adding strings are internalized without the feedback cache.
- **RegExp.** Machine code for a pattern is made of its bytecode (`src/regexp/regexp_native.blood`), as with `--regexp-assemble-from-bytecode`, not by a
  macro assembler of its own. A replacement pattern is expanded for each match
  instead of being compiled to parts. The code of the linear engine is not cached.

## Temporal
- V8 calls the Rust library `temporal_rs` and through it ICU4X. Neither is in the reference clone, so `src/temporal` implements the
  proposal from its specification, with test262 and Node 26 as the judges of behaviour and of messages. `js-temporal-objects.cc` itself is ported.
- An object has a ByteArray with the words of its value where V8 has a pointer to a Rust object. The time zone of a ZonedDateTime is a string next to it.
  The instance types of the Temporal objects are at the end of the list.
- Strings are parsed by the grammar of the specification, also where V8's status file expects a test to fail.
- Time zones come from the system's TZif files, and their names and links from `tzdata.zi` and `zone.tab`, instead of ICU's `zoneinfo64`.
- **Calendars.** The Chinese, the Korean and the Umm al-Qura years are tables that `tools/temporal/gen_calendar_tables.mjs` reads from Node, because
  they follow astronomical data; outside of the tables and in the other calendars, arithmetic whose constants were checked against Node.
  In the code a `Zone` carries the calendar of a ZonedDateTime.

## Front end (src/ast, src/parsing, src/strings, src/common/message-template.h)

Structure:

- `Ast` holds every node, scope, variable and string of a parse in vectors, and ids of 32 bits stand for pointers. The scope classes
  (`Scope`, `DeclarationScope`, `ModuleScope`, `ClassScope`, with their rarely used data) are one struct.
- `ParserBase<Impl>`, `Parser` and `PreParser` are one struct. With `preparsing` set the parser builds nodes in the same vectors and
  drops them after the function (V8's preparser has expressions of a few bits instead). It needs more memory for the time of one function.
- Expression scopes are entries of a stack, not C++ objects on the machine stack. Label sets are linked cells, not vectors.
- AST visitors are a function that lists the children of a node, and explicit stacks where trees can be deep.
- The stack check counts nested productions: `Parser.max_depth` (2400 by default, measured to be safe with 8 MB of stack) replaces the
  address limit. V8 accepts deeper nesting, or less, depending on its stack size. The error is the same: a stack overflow, and no `SyntaxError`.

Heap:

- The front end has no heap values. Strings are interned in `AstStrings` with a hash of their own; the heap stage makes `String`s of them.
- Scopes around an eval or a lazily parsed function come as `ScopeInfoData`, a plain description of a `ScopeInfo`. `Ast.outer_scope_infos` makes it
  from scopes; the heap stage has to make it from `ScopeInfo` objects, and those from scopes.
- Preparse data are a vector in the parser, with children by index, in V8's byte format. `preparse_data_heap.blood` packs them into heap objects.
- Module requests keep the order in which they are first seen, with an index. V8 sorts them in a set by specifier and attributes, but then gives them out by the
  same index.
- Arguments of error messages are interned strings, or numbers turned to strings when the error is reported.

Source text:

- A `CharStream` owns its text as chunks and does not look at heap strings. V8's streaming callback is a list of chunks that must be complete.
  A stream over a part of a source cannot go back before that part.
- `LiteralBuffer` has a vector for one-byte and one for two-byte text instead of converting in place.
- The Unicode tables are generated from the Unicode version of the ICU in Node (`tools/parsing/gen_tables.mjs`). What `unicode.cc` has only for builds
  without ICU (case mapping, `Letter`) is not there.

Behaviour that is left out or done elsewhere:

- Every regular expression literal is parsed once with `v8.regexp` for its early errors. The result is dropped, and the literal is compiled when it runs.
- `FindVariableDeclaredIn` looks at declarations in source order and not in the order of a hash table. The first conflict is reported.
- The callback for compile hints from the embedder, parse tasks on other threads, use of the logger and
  runtime call statistics are left out. Use counters are in `Parser.use_counts`.
- The AST and scope printers print ids where V8 prints addresses, and can leave those out so that two parses can be compared.

## Execution, builtins and flags
- Frames are on the isolate's own register stack, with V8's order of slots; the return address is a small number, since the callers are Blood code.
- `BuiltinArguments` are read from the frame. Builtins are found by the address of their entry (`builtin_id`), not by V8's numbers; `Builtin::kIllegal` is 0.
- `Runtime::FunctionForId` is a table of C entries of one signature `(iso, arguments, count)`.
- Flags belong to an isolate, not to the process, and are not frozen. There is no `--help`, no flag hash, no `ResolveContradictionsWhenFuzzing` and no check of
  `DEFINE_REQUIREMENT`. `--stack-size` limits the native stack only. Values are those of a release build for x64 on Linux.
- The bytecode decoder prints a constant that is not a string or a number as `<TYPE>`.

## Interpreter and inline caches (`src/interpreter/interpreter*`, `src/ic`)
- The interpreter is one Blood function with a loop and a match over the bytecodes, not a code object per bytecode. Calls of JavaScript from JavaScript stay in
  that loop: they push a frame on the register stack and go on. Only a builtin, an accessor or a trap that calls back makes a new native frame.
- A handler is always data: a Smi, a `LoadHandler`/`StoreHandler`, or a weak reference to a cell or a map. V8 has `Code` handlers for slow accesses; here those have
  Smi handlers of a kind of their own.
- An access that misses makes a full lookup of its own first and then the handler; V8 uses one `LookupIterator` for both.
- There is no homomorphic state, so a site that sees many maps with one layout becomes megamorphic. `CloneObjectIC` has no side-step transitions, and object
  literals and arrays have no allocation sites or mementos: an array literal does not learn the elements kind of the arrays before it.
- `DefineKeyedOwnPropertyInLiteral` records no feedback. `for-in` has no `ForInEnumeratorHolder`.
- Interrupts at loops and calls are termination, garbage collection, the first feedback vector and the compiler. `%GetFeedback` returns undefined.
- The stub caches keep their entries through minor collections, as nothing moves. Generic keyed accesses put handlers for fields in them, where V8 looks at the
  descriptors each time.
- `instanceof` and loads of the length of a typed array do the work of `Function.prototype[Symbol.hasInstance]` and of the `length` getter in place where
  neither can throw or call a script.
- `--stack-size` is the size of the register stack; the native stack may be eight times as big, because Blood's frames are bigger than V8's.
- A chain of bound functions is followed in a loop, and its arguments are collected once.

## Exceptions and d8 (`src/execution/message_object.blood`, `src/d8`, `src/extensions`)
- A `JSMessageObject` is a FixedArray, and there is one message listener.
- d8 has no `d8.profiler`, `d8.log`, FastCAPI functions, objects with interceptors, `os.system` or interactive shell. `console.profile` and
  `gc({ type: 'major-snapshot' })` trap.
- The isolate of a worker lives until the isolate that made it ends; V8 frees it with its JavaScript object.
- `performance.measureMemory` infers the native context of an object from its map only, so more memory counts as shared and the ranges are wider than V8's.
  Every request makes one collection of its own.
- The serializer reads and writes objects property by property. Shared objects, shared strings and WebAssembly objects cannot be cloned.
- A stack that `console.trace` prints shows every builtin as a `BuiltinExitFrame`, without the name in V8's list of builtins.
- Access checks know the security tokens of realms and the policies of `d8.test`'s objects. The functions of d8 themselves do not check their receiver.
- An external string has a copy of its characters, which it owns, and no resource object. Strings in the young generation can be externalized.
- With `--mock-arraybuffer-allocator` a big buffer has 64 KB, as in V8; `--multi-mapped-mock-allocator` is not there.

## Bytecode compiler (`src/interpreter/bytecode_*`, `src/codegen/compiler.blood`)

- The builder, the register optimizer, the writer and the constant array builder are structs that the generator owns. Constants are AST values until the function is
  finished; `bytecode_generator_heap.blood` then makes heap objects of them, in V8's order.
- The control flow builders and the scopes of the generator are plain values that the visiting functions open and close by hand; C++ does it in destructors.
- How deep a tree may be is counted in levels and not measured with the stack pointer. The limit follows from the frame size of the build: about 2300 levels in a
  release build, 500 in a build without optimization. V8 gives a RangeError at another depth.
- The compilation cache keeps an entry until it was not used for some full collections and the table has to grow; V8 drops it when the bytecode is flushed.
- The coverage counters of a function are a byte array that is found by the unique id of its `SharedFunctionInfo`, not by a `DebugInfo`. The binary coverage modes are left out.
- `--print-bytecode` prints objects of the constant pool by type and name, without addresses.
- There is one compilation at a time, on the main thread.
- A function that is compiled lazily interns the names of an outer scope only if its own source text mentions them, when that scope has 32 or more. V8 interns
  them all. With escapes or characters beyond ASCII in the source it is all of them here too.

## Optimizing compiler (`src/maglev`)
- There is one compiler, between Maglev and Turbofan: Maglev's way from bytecode and feedback to a graph, with checks that leave the code, and
  Turbofan's passes that pay off most (escape analysis, number truncation, inlining of functions, accessors, constructors and array callbacks). No
  Sparkplug, no Turboshaft, no second tier. It compiles on the main thread, when a function has used up its interrupt budget (`--invocation-count-for-maglev`).
- x64 with AVX and BMI2 only; other processors interpret everything, as `--jitless` does.
- Compiled code runs on the interpreter's register stack for its frame header and keeps values in registers and on the native stack. An exit writes the
  interpreter's frame and goes on there. The frames of inlined functions are written when something can look at them: calls, exceptions, collections.
- Code and its exits refer to objects strongly: maps, prototypes and functions that are embedded live as long as the code. V8 holds maps weakly there.
- Code that depends on something is thrown away when it changes, as in V8. After several exits a function is compiled with fewer assumptions, and at last not at all.
- Bytecodes that are rare in hot code are not in the graph: the code calls the interpreter's handler for that one bytecode.
- Loads don't change the elements kind of what they read, and an array literal does not learn from the arrays before it.
- `f.arguments` of an inlined function has its numbers in boxes that belong to the code; reading them copies.
- `%GetOptimizationStatus` and the natives like it answer for this compiler as if it were Maglev, so tests that ask for Turbofan's status differ.

## Builtins of objects, functions, arrays, iterators, errors and proxies
- An array method that V8 has as a fast and a slow Torque path is one function with a fast loop that hands over to the generic one.
  The continuations for deoptimized code are left out, and so are allocation sites in `new Array` and in literals.
- `CallSiteInfo` keeps bytecode offsets, and no code object. The raw stack of an error is a list of those, taken when the error is made.
- The accessors of `stack` are recognized by their identity; V8 makes them from a `FunctionTemplateInfo`.
- A builtin that V8 ends with a tail call into JavaScript (`Function.prototype.call`, `Reflect.apply`, traps) has a flag in its frame, and
  stack traces leave such a frame out.
- `Builtins::Generate` order: the properties of the global object are renumbered at the end of the setup (`order_globals`), since the areas
  install themselves in another order than `Genesis::InitializeGlobal`.
- Without Intl, methods like `Array.prototype.toLocaleString` pass no locale arguments on.
- The `zipKeyed` helper has the type of the `zip` helper with keys, and `windows` keeps its window in a ring buffer.
- The callbacks of an embedder that decide about code from strings are absent; only the flag of the context counts. There are no trace categories.

## Promises, collections, buffers, modules
- Microtasks: one loop in Blood stands for the CSA builtin RunMicrotasks and the C++ entry around it. A queue that belongs to a context
  is found in a list on the side, not in the native context, and is never freed.
- The collector cannot post a task. The cleanup task of finalization registries is posted before the next task is added and right after
  a task ran, before its microtasks, which gives the order that V8 has with a platform that posts during the collection.
- A minor collection keeps what survived one collection; V8 needs two. With --handle-weak-ref-weakly-in-minor-gc, with which scripts can
  tell the difference, it takes two here as well (`age_survivors` in `src/heap/gc.blood`).
- The heap's limits come from V8's flags by V8's rules (`src/heap/configure.blood`), but the size of a semispace is only how much is allocated between two
  minor collections. It does not grow by itself: 16 MB unless a flag says otherwise. `--min-semi-space-size` and `--min-old-space-size` do nothing.
- All waiters of `Atomics.wait` and `Atomics.waitAsync` in the process are in one list in the order in which they came; V8 has a list for each location.
  Isolates share the state of the process by the address of a block, which a new isolate gets from the one that made it.
- Builtins that V8 has twice (C++ and Torque, or fast and slow path with the same result) are here once.
- Closures that promise builtins make (V8's Torque contexts) are builtin functions whose context holds the same slots.
- Base64 and hex are decoded by the portable loops of simdutf, which V8 takes from third_party.
- d8's module loader keeps one map per realm from type and path to module. WebAssembly modules, code caches and `--bundle-reprl` are
  left out.
- Everything that is only there for a debugger (the async event delegate, side effect checks, `await` prediction) is left out.

## RegExp
Representation:
- Parse trees, nodes, range lists, alternatives and traces live in arenas (`Zone`, `Compiler`) and are addressed by u32 ids;
  `NONE` is null. V8's in-place changes of a shared `ZoneList` are changes of one pooled list.
- Nodes are one flat record with a kind instead of a class hierarchy. Labels are u32 ids given out by the macro assembler.
- `Trace` is a copyable value; deferred actions are records in `Compiler.deferred` instead of a chain of traces.
- Errors and `EmitResult::Error` are Blood failures. Regexp flags that V8 reads from `v8_flags` are fields of `Config`.
- The parser is not a template: patterns are always UTF-16 slices.

Macro assembler:
- `RegExpMacroAssembler` is the trait `Masm` with its state in `MasmBase`; code emission is generic over it. `GetCode` is not
  part of the trait, because what it returns depends on the backend: `RegExp.assemble_into` ends before it.
- `BytecodeGenerator` emits `SkipUntilGtOrNotBitInTable` when the code generator asks for it. V8 only produces that bytecode in
  the peephole optimizer and traps here.
- The peephole optimizer's sequence trie is a table of rules. Jump targets inside a replaced sequence are found with a dense
  array instead of maps.
- The tracer, the disassembler and the graph printers write label and node ids where V8 writes addresses.

Stack depth: V8 compares the native stack pointer with a limit. Here:
- graph analysis and `CaptureRegisters` are not recursive; analysis reports "Stack overflow" beyond 25000 nested nodes.
- `to_node` counts its depth, weighted by frame size, up to about 4 MB of stack; class nesting is limited to 8000.
- the linear engine leaves patterns nested deeper than 15000 trees to Irregexp.
  The depths at which these errors appear are near those of Node on x64, not equal.

Execution:
- The interpreter runs on u32 words; the bytecode is checked once when it is loaded instead of at each access.
- A match asks every 1024 backtracks whether it is to terminate. Other interrupts wait until it ends, and subjects cannot change representation
  during a match, so nothing returns `MatchResult.Retry`.
- Atoms are searched with `v8.strings.StringSearch`, which is built for each search instead of kept in the isolate.
- `RegExp` holds its own code. The compilation cache and the results cache are with the heap objects, in `src/objects/js_regexp.blood` and `src/builtins/regexp_match.blood`.
- After a zero-length match at the end of a batch, `GlobalExecRunner` advances the index for every engine; V8 only does it for
  Irregexp and relies on the linear engine to do it.
- The linear engine keeps thread state in pooled slots. The code fragments V8 passes as closures are the enum `NfaBody`.

Unicode data: case folding and property tables are generated by `src/regexp/gen` from UCD 17.0 text files (the ICU version of
Node 26) into `unicode_data.blood`. V8 asks ICU at run time and generates `special-case.cc` for the ignore set.

## Code generator (`src/codegen`, `src/diagnostics`)

Build configuration: x64 System V, no sandbox, no pointer compression, no static roots, no TSAN, no Windows unwind
information, no CET landing pads (`endbr64` emits nothing). Macros that exist only for those builds are not there:
`Decompress*`, `*SandboxedPointer*`, `*TrustedPointer*` barriers, `IsObjectTypeFast`, `CompareInstanceTypeWithUniqueCompressedMap`,
`UnpackMapWord`, `MaybeJumpIfReadOnlyOrSmallSmi`, `CallTSAN*`, `Enter/ExitSandbox`. `JumpJSFunction` is unreachable in V8 and absent.

### Assembler
- One `Assembler` type is both `Assembler` and `MacroAssembler`. Other architectures implement `v8.codegen.AssemblerInterface`,
  which the safepoint, handler, comment and jump tables use.
- One `Operand` holds a register, a memory operand, a label or an immediate. V8's overloads became one function with trait
  bounds (`RegMem`, `XmmMem`, `RegMemImm`) that looks at the operand at run time; a combination V8 has no overload for traps.
- Blood has no overloading by argument count or kind where the meaning changes, so names got suffixes: `Op3` for the three-operand
  form, `_imm`, `_smi`, `_int`, `_ref`, `_object`, `_double`, `_256`, `_cl`, `_rax`, `_ndd`, `_near`, `_if`, `_address`;
  `SmiTag2`/`SmiUntag2` (source and destination differ), `AllocateStackSpace_reg`, `DropArgumentsUnderReturnAddress`, `Ret_dropping`.
- The size-taking `ccmp`/`ctest` helpers are the public form of V8's size-suffixed list.
- CPU features are a value in `AssemblerOptions`, not static fields. Instructions do not check that their feature is enabled;
  macros use `supports(feature)`.
- Labels are ids into a table of the assembler, and stay valid when the assembler moves.
- V8's `DCHECK`s that guard against wrong code are checks that always run (`v8.codegen.check`); those that only restate types are gone.
- The buffer is a growing byte vector. There is no external assembler buffer, so its overwrite test is not ported.
- Internal references are relative to the start of the code until `relocate` runs when the code is installed.
- `Pinsr*` return the offset of the load for the trap handler instead of taking a pointer.
- Heap objects are plain 64-bit values. `CodeDesc` lists embedded objects, code targets and requested heap numbers; the code
  holds indexes until it is installed.
- Safepoints are written with an explicit `commit`; V8 does it when the builder object is destroyed. Frame and comment scopes are
  pairs of calls (`enter_frame_scope`/`leave_frame_scope`, `open_comment`/`close_comment`).

### Macro assembler
- Where fields, roots, builtins and isolate slots are comes from layout values (`IsolateLayout`, `HeapLayout`, builtin entries). A
  field left at -1 traps with "unimplemented: the isolate or heap layout has no ..." when code asks for it.
- A deoptimization exit is 7 bytes when the builtin table is out of reach of an 8-bit displacement, V8's is 4. The size is computed
  from the layout.
- Calls of builtin code objects for a snapshot, and the constants table of embedded builtins, trap with "unimplemented".
- Constants that V8 reads through external references (`address_of_*`) are one block that the embedder installs.
- `AssertUndefinedOrAllocationSite` compares with roots.

### Tables, descriptors and listings
- Tables are read from bytes, not from `Code` or `BytecodeArray` objects.
- Interface descriptors are values found by name. Entrypoint tags and sandboxing modes are left out; the descriptors generated from
  Torque are written out in Blood.
- `TickCounter.tick` does not enter a safepoint of the local heap.
- Source positions are not resolved to lines, columns and script names; `inlining_stack` returns offsets and function ids.
- The disassembler returns strings. Names of objects, builtins, roots and external references are data given by the caller
  (`NameConverter`, `ListingNames`) instead of lookups in an isolate.
- The eh-frame writer takes DWARF register numbers and an `EhFrameArch` value.
- The unwinder has no pointer authentication.

### Executable memory
- `CodeRange` is a small first-fit manager over `mmap` and `mprotect`. Pages are writable or executable, never both.

## Between the parts
- One service, `v8.Sys`, has the memory calls of the heap and of the code range. One, `v8.base.logging`, has fatal errors and checks.
  `dbg` prints nothing in a release build, so a failed `v8.base.check` or `fatal` of the heap-free code ends the process there without its message: those
  functions are pure, and Blood lets only a function that declares it write to a file. The runtime's `v8.fatal` and `unimplemented` write theirs.
- The heap's string hash reads raw memory (`rapidhash_memory`), because Blood has no slices over it. `v8.strings` has the same function
  for slices, and a test compares the two.
- The collector and `current_sp` run the stubs of `src/codegen/x64/stack_stub.blood`, V8's `PushAllRegistersAndIterateStack` and a stub that
  returns the stack pointer.
- The defaults of `HeapLayout`, `IsolateLayout` and `RootLayout` repeat numbers of the runtime. `macro_assembler_layout_tests.blood` compares them.
- Not connected yet: the heap does not allocate code objects from a `CodeRange`, the front end's scopes and literals do not become
  heap objects (strings and BigInts do).
- The parser's strings are internalized when they are first asked for, not all at once after the parse.
- Every BigInt operation has a `Processor` of its own, so the cached inverse of a divisor (`CachedMod`) does not last from one `%` to the next, and
  long operations are not interrupted.
