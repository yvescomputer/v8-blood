# Status

What runs today: d8 with the parser, the bytecode compiler, the Ignition interpreter with inline caches, an optimizing compiler for x64, the builtins of
ECMAScript, the regexp engines with machine code, workers and the collector. There is no Intl, no WebAssembly, no Sparkplug or Turbofan, no debugger, no snapshot
and no public API. `docs/LEDGER.tsv` has the state of every file of V8, `docs/DEPARTURES.md` says where the port does things in another way.

Measured on 2026-12-25 on branch `jit`, `python3 tools/build/release.py --pgo -o out/d8`, V8 9fc97780 and test262 3bdf15a6e2.

## Building d8, and speed

```
python3 tools/build/release.py --pgo -o out/d8    # about 90 s; --symbols for a debugger; without --pgo about 30 s and 10 % slower
python3 tools/bench/run.py out/d8 "node --jitless" node
python3 tools/deep_nesting.py out/d8              # after changes to the build: no input may overflow the native stack
```

This is the way to build a d8 for suites and timings. It needs clang and llvm-link of LLVM 23, which compile the LLVM IR that Blood writes; `--plain` does
without them and is 1.8 times slower. `docs/BLOOD_NOTES.md` says what each step brings. All runners take `out/d8` by default. Best of three runs, on a
Ryzen 9 9950X3D:

| `tools/bench` | d8 | the interpreter alone, before | node --jitless | node | d8 / node |
|---|---:|---:|---:|---:|---:|
| arrays | 9.6 ms | 14.9 ms | 16.0 ms | 9.0 ms | 1.07 |
| binarytrees | 5.6 ms | 36.0 ms | 30.2 ms | 6.0 ms | 0.93 |
| crypto | 0.6 ms | 22.2 ms | 17.3 ms | 0.4 ms | 1.50 |
| deltablue | 1.3 ms | 18.2 ms | 16.7 ms | 1.4 ms | 0.93 |
| fannkuch | 1.2 ms | 8.6 ms | 12.1 ms | 1.5 ms | 0.80 |
| fib | 0.8 ms | 9.2 ms | 9.6 ms | 1.1 ms | 0.73 |
| json | 2.2 ms | 3.7 ms | 2.9 ms | 2.9 ms | 0.76 |
| nbody | 1.0 ms | 43.5 ms | 41.3 ms | 0.8 ms | 1.25 |
| raytrace | 0.6 ms | 10.9 ms | 9.6 ms | 0.8 ms | 0.75 |
| regexp | 1.2 ms | 3.3 ms | 7.6 ms | 1.4 ms | 0.86 |
| richards | 0.6 ms | 10.7 ms | 11.4 ms | 0.6 ms | 1.00 |
| spectral | 0.3 ms | 14.5 ms | 15.1 ms | 0.4 ms | 0.75 |
| splay | 17.2 ms | 55.9 ms | 44.0 ms | 11.8 ms | 1.46 |
| strings | 8.0 ms | 20.7 ms | 17.7 ms | 12.4 ms | 0.65 |
| geometric mean of x / node | **0.93** | 7.93 | 7.97 | 1 | |

These programs are small and hot. `python3 tools/bench/warm.py` lets them run for a while first: 0.99. Real programs are slower than in node, whose second
compiler and whose builtins in machine code pay off there:

| `tools/libraries/run.py`, ms a round | first d8 | node | | warm d8 | node | |
|---|---:|---:|---:|---:|---:|---:|
| typescript | 1124 | 418 | 2.69 | 496 | 207 | 2.39 |
| acorn | 176 | 123 | 1.42 | 78.2 | 76.2 | 1.03 |
| esprima | 154 | 103 | 1.49 | 77.2 | 65.3 | 1.18 |
| prettier | 192 | 86.5 | 2.22 | 40.7 | 19.9 | 2.05 |
| lodash | 45.5 | 31.3 | 1.45 | 21.0 | 14.4 | 1.46 |
| marked | 84.6 | 82.1 | 1.03 | 17.9 | 11.0 | 1.62 |
| immutable | 54.5 | 24.4 | 2.23 | 17.1 | 5.65 | 3.02 |
| ramda | 10.5 | 8.9 | 1.17 | 1.67 | 0.68 | 2.46 |
| handlebars | 18.0 | 12.9 | 1.40 | 2.21 | 0.64 | 3.46 |
| yaml | 34.6 | 18.6 | 1.86 | 10.5 | 4.21 | 2.49 |
| underscore | 6.5 | 5.7 | 1.15 | 0.74 | 0.36 | 2.05 |
| bignumber | 6.0 | 6.9 | 0.88 | 0.53 | 0.32 | 1.64 |
| geometric mean of d8 / node | | | **1.50** | | | **1.95** |

With the interpreter alone the means were 3.2 and 10.6. Slow compared with node are still BigInts, `instanceof`, classes with private members, typed arrays, `await`
and `Math.sin` in small loops (2 to 5 times), and warm code that spends its time in the runtime rather than in compiled code.

## Tests of the compiler and the collector

```
python3 tools/compiler/run.py                 # 37 programs in 6 modes; see docs/ARCHITECTURE.md
python3 tools/libraries/run.py --check        # the 12 libraries in 6 modes, against node
python3 tools/fuzz/fuzz.py 1 200 -- --invocation-count-for-feedback-allocation=1 --invocation-count-for-maglev=2
python3 tools/webkit/run.py --v8 CHECKOUT     # V8's test/webkit
```

All of the first two agree. 650 random programs, 250 of them compiled at once and 150 more with a verified heap, differ from node only in what they print of the
global object. test/webkit passes with 544 of 544 tests interpreted, with the usual thresholds and compiled at once. test262 gives the numbers below
both interpreted and with everything compiled after two calls. mjsunit: with everything compiled at once 3 tests more fail than with the usual thresholds
(`osr-elements-kind`, `regress-4578`, `turbolev/regress-567177599`: the elements kind or the moment of an exit is another).

## test262

```
node tools/test262.mjs -j 24 --out out/test262.json     # everything
node tools/test262.mjs built-ins/Map language/expressions --shard 1/4 -v
node tools/test262.mjs --selftest
node tools/test262/status.mjs out/test262.json          # the tables below
```

A test passes if all its runs (strict and sloppy, module, raw) pass. A crash is a signal, a trap of Blood or a path that is not ported. Skipped tests
are not counted as passed.

54111 tests; 96731 of 97098 runs passed.

| directory | pass | fail | crash | timeout | skipped |
|---|---:|---:|---:|---:|---:|
| annexB | 1048 | 26 | 0 | 0 | 0 |
| built-ins | 23952 | 56 | 0 | 0 | 0 |
| harness | 119 | 0 | 0 | 0 | 0 |
| intl402 | 0 | 0 | 0 | 0 | 3436 |
| language | 23830 | 157 | 0 | 0 | 0 |
| staging | 1480 | 7 | 0 | 0 | 0 |
| **total** | 50429 | 246 | 0 | 0 | 3436 |

| builtin (`built-ins/`) | pass | fail | crash | timeout | skipped |
|---|---:|---:|---:|---:|---:|
| AbstractModuleSource | 8 | 0 | 0 | 0 | 0 |
| AggregateError | 25 | 0 | 0 | 0 | 0 |
| Array | 3093 | 1 | 0 | 0 | 0 |
| ArrayBuffer | 222 | 0 | 0 | 0 | 0 |
| ArrayIteratorPrototype | 28 | 0 | 0 | 0 | 0 |
| AsyncDisposableStack | 104 | 0 | 0 | 0 | 0 |
| AsyncFromSyncIteratorPrototype | 38 | 0 | 0 | 0 | 0 |
| AsyncFunction | 18 | 0 | 0 | 0 | 0 |
| AsyncGeneratorFunction | 23 | 0 | 0 | 0 | 0 |
| AsyncGeneratorPrototype | 48 | 0 | 0 | 0 | 0 |
| AsyncIteratorPrototype | 13 | 0 | 0 | 0 | 0 |
| Atomics | 398 | 0 | 0 | 0 | 0 |
| BigInt | 77 | 0 | 0 | 0 | 0 |
| Boolean | 51 | 0 | 0 | 0 | 0 |
| DataView | 554 | 6 | 0 | 0 | 0 |
| Date | 614 | 0 | 0 | 0 | 0 |
| DisposableStack | 93 | 0 | 0 | 0 | 0 |
| Error | 58 | 35 | 0 | 0 | 0 |
| FinalizationRegistry | 47 | 0 | 0 | 0 | 0 |
| Function | 504 | 5 | 0 | 0 | 0 |
| GeneratorFunction | 23 | 0 | 0 | 0 | 0 |
| GeneratorPrototype | 61 | 0 | 0 | 0 | 0 |
| Infinity | 6 | 0 | 0 | 0 | 0 |
| Iterator | 722 | 1 | 0 | 0 | 0 |
| JSON | 166 | 0 | 0 | 0 | 0 |
| Map | 207 | 0 | 0 | 0 | 0 |
| MapIteratorPrototype | 11 | 0 | 0 | 0 | 0 |
| Math | 327 | 0 | 0 | 0 | 0 |
| NaN | 6 | 0 | 0 | 0 | 0 |
| NativeErrors | 94 | 0 | 0 | 0 | 0 |
| Number | 340 | 0 | 0 | 0 | 0 |
| Object | 3415 | 0 | 0 | 0 | 0 |
| Promise | 736 | 0 | 0 | 0 | 0 |
| Proxy | 311 | 0 | 0 | 0 | 0 |
| Reflect | 153 | 0 | 0 | 0 | 0 |
| RegExp | 1897 | 0 | 0 | 0 | 0 |
| RegExpStringIteratorPrototype | 17 | 0 | 0 | 0 | 0 |
| Set | 384 | 0 | 0 | 0 | 0 |
| SetIteratorPrototype | 11 | 0 | 0 | 0 | 0 |
| ShadowRealm | 62 | 2 | 0 | 0 | 0 |
| SharedArrayBuffer | 105 | 0 | 0 | 0 | 0 |
| String | 1238 | 0 | 0 | 0 | 0 |
| StringIteratorPrototype | 7 | 0 | 0 | 0 | 0 |
| SuppressedError | 22 | 0 | 0 | 0 | 0 |
| Symbol | 98 | 0 | 0 | 0 | 0 |
| Temporal | 4628 | 0 | 0 | 0 | 0 |
| ThrowTypeError | 13 | 1 | 0 | 0 | 0 |
| TypedArray | 1453 | 0 | 0 | 0 | 0 |
| TypedArrayConstructors | 740 | 4 | 0 | 0 | 0 |
| Uint8Array | 69 | 1 | 0 | 0 | 0 |
| WeakMap | 141 | 0 | 0 | 0 | 0 |
| WeakRef | 29 | 0 | 0 | 0 | 0 |
| WeakSet | 85 | 0 | 0 | 0 | 0 |
| decodeURI | 55 | 0 | 0 | 0 | 0 |
| decodeURIComponent | 56 | 0 | 0 | 0 | 0 |
| encodeURI | 31 | 0 | 0 | 0 | 0 |
| encodeURIComponent | 31 | 0 | 0 | 0 | 0 |
| eval | 10 | 0 | 0 | 0 | 0 |
| global | 29 | 0 | 0 | 0 | 0 |
| isFinite | 15 | 0 | 0 | 0 | 0 |
| isNaN | 15 | 0 | 0 | 0 | 0 |
| parseFloat | 54 | 0 | 0 | 0 | 0 |
| parseInt | 55 | 0 | 0 | 0 | 0 |
| undefined | 8 | 0 | 0 | 0 | 0 |
| **total** | 23952 | 56 | 0 | 0 | 0 |

| part of the language (`language/`) | pass | fail | crash | timeout | skipped |
|---|---:|---:|---:|---:|---:|
| arguments-object | 263 | 0 | 0 | 0 | 0 |
| asi | 102 | 0 | 0 | 0 | 0 |
| block-scope | 145 | 0 | 0 | 0 | 0 |
| comments | 52 | 0 | 0 | 0 | 0 |
| computed-property-names | 48 | 0 | 0 | 0 | 0 |
| destructuring | 18 | 1 | 0 | 0 | 0 |
| directive-prologue | 62 | 0 | 0 | 0 | 0 |
| eval-code | 343 | 4 | 0 | 0 | 0 |
| export | 3 | 0 | 0 | 0 | 0 |
| expressions | 11136 | 105 | 0 | 0 | 0 |
| function-code | 217 | 0 | 0 | 0 | 0 |
| future-reserved-words | 55 | 0 | 0 | 0 | 0 |
| global-code | 40 | 2 | 0 | 0 | 0 |
| identifier-resolution | 13 | 1 | 0 | 0 | 0 |
| identifiers | 268 | 0 | 0 | 0 | 0 |
| import | 129 | 0 | 0 | 0 | 0 |
| keywords | 25 | 0 | 0 | 0 | 0 |
| line-terminators | 41 | 0 | 0 | 0 | 0 |
| literals | 536 | 0 | 0 | 0 | 0 |
| module-code | 598 | 3 | 0 | 0 | 0 |
| punctuators | 11 | 0 | 0 | 0 | 0 |
| reserved-words | 27 | 0 | 0 | 0 | 0 |
| rest-parameters | 21 | 0 | 0 | 0 | 0 |
| source-text | 1 | 0 | 0 | 0 | 0 |
| statementList | 80 | 0 | 0 | 0 | 0 |
| statements | 9416 | 41 | 0 | 0 | 0 |
| types | 113 | 0 | 0 | 0 | 0 |
| white-space | 67 | 0 | 0 | 0 | 0 |
| **total** | 23830 | 157 | 0 | 0 | 0 |

3436 skipped: ECMA-402 folder; the engine has no Intl

### What does not pass

V8's own `test/test262/test262.status` expects each of these tests to fail in V8 or skips it; no test that V8 has to pass is among them. A port of V8
gives the same results, so they stay:

| tests | why |
|---:|---|
| 83 | the order of steps in assignments to references and properties: ToPropertyKey, the check of the base, the binding that a name has (V8 bugs 4248 to 4251) |
| 35 | `Error.prototype.stack` as an accessor; V8 skips them |
| 34 | proper tail calls; V8 skips them |
| 25 | the legacy static properties of RegExp and `compile` from another realm or for a subclass |
| 20 | decorators |
| 50 | single tests: names of globals that eval and scripts may not declare, `with` and proxies, `Function.prototype.caller` and `arguments`, immutable buffers in typed arrays and DataView, source phase imports, `staging/sm` |


### The runner was checked

- `--selftest`: 35 small tests of which each must pass, fail, crash, time out or be skipped, as its name says. All 35 answers are right.
- With Node 26.15.1 (V8 14.6) as the engine (`--engine node`): 49544 pass, 1062 fail, 44 crash, 23 timeouts, 3438 skipped of 54111 tests. The
  failures are features that V8 got after 14.6 (Iterator helpers, `import defer`, `Promise.allKeyed`, immutable buffers, ShadowRealm behind a flag, ..)
  and what `test262.status` lists. The 23 timeouts are tests of `Atomics.waitAsync` with agents: Node's event loop does not wake for
  them in `tools/test262/node_engine.mjs`. The crashes are `import defer` in Node.
- `intl402` is skipped as INTERPRETING.md asks for an engine without ECMA-402; `--intl` runs it anyway.

## V8's test/mjsunit

```
python3 tools/mjsunit/run.py -j 12 --results out/mjsunit.json
```

The runner reads `test/mjsunit/mjsunit.status` with the variables of a release build for x64 on Linux without Intl and WebAssembly, and gives d8 the
flags and files that a test asks for.

| | tests |
|---|---:|
| pass | 7301 |
| skip themselves (`assertOptimized` and `assertMaglevved` of mjsunit.js end a test early, because this engine reports lite mode) | 897 |
| fail and are expected to by V8's status file | 3 |
| fail an assertion about the tier that a function or a regexp has reached | 48 |
| fail | 34 |
| crash (all of them traps at a path that is not ported, `unimplemented: ..`) | 13 |
| **run** | 8296 |


Only 7301 of these tests say something about the engine. The 897 that end early check little more than that their first lines run.

Left out, 2408 tests:

| tests | why |
|---:|---|
| 1559 | WebAssembly |
| 409 | V8 skips them in every build |
| 244 | the V8 sandbox (`sandbox/`) |
| 107 | only for builds with pointer compression |
| 26 | tests of V8's tools (`tools/`) |
| 25 | fast API calls, which only optimizing tiers make |
| 20 | only for builds with lower limits |
| 13 | Intl |
| 5 | `bugs/`, which V8 expects to fail |

The 47 tests that fail or crash, without those about tiers:

| tests | what is missing |
|---:|---|
| 6 | allocation sites, and the maps of clones: `allocation-site-cache`, `array-literal-transitions-no-pretenuring`, `opt-elements-kind`, `regress-4121`, `regress-trap-allocation-site-cache`, `es9/object-spread-ic-shapes` |
| 6 | the CPU profiler (`console.profile`, `d8.profiler`; 5) and the logger (`d8.log`; 1) |
| 6 | natives: `%GetGeneratorScope*` (the debugger's ScopeIterator; 4), `%GetBytecode`, `%DisallowCodegenFromStrings` |
| 5 | objects with interceptors in `d8.test` |
| 3 | WebAssembly that the status file does not mention, and `%WasmArray` |
| 3 | `--multi-mapped-mock-allocator` |
| 3 | they wait for a function to be optimized, and mjsunit.js does not notice (`compiler/regress-519664497`, `compiler/regress-577323082`, `turboshaft/regress-539984773`) |
| 2 | `d8.test.verifySourcePositions` |
| 2 | `%ShareObject` |
| 1 | `%TakeHeapSnapshot` |
| 1 | `%ForceFlush` does nothing, bytecode is not flushed (`regress-v8-13190`) |
| 1 | `cputracemark` |
| 1 | an extension whose source comes from `--expose-gc-as` (`maglev/regress-590864023`) |
| 1 | the suppression of `Math.pow` for the correctness fuzzer (`regress-564012076`) |
| 1 | case folding of regexps as V8 does it without Intl; this engine always folds with the full Unicode tables (`es6/unicode-regexp-ignore-case-noi18n`) |
| 2 | an object that a collection should have freed, kept by an old value on the native stack: `array-buffer-limit`, `weakrefs/minor-gc-two-weakrefs`. They pass in other builds |
| 3 | wrong results whose cause has not been found: `regress-577749896` and `maglev/regress/regress-584120805` (both overflow the stack on purpose), `regress-crbug-1442801` (`d8.terminate` during an import) |

## Unit tests

`blood test` and `blood test --release` pass on the measured commit: 1094 tests each. `globals script under GC stress` needs more than the default 30 s: `--timeout 300`.

## Audit of the ledger

All 659 rows that were marked done were compared with V8's source by scripts: functions of the V8 file without a counterpart, runtime functions and
builtins that are not installed, flags that are defined and never read, message templates that are never used. The suspicious ones were then read by
hand. 61 rows were corrected, about half of them from done to partial. The scripts find what is absent, not what is wrong, so a row marked done that
they did not flag has not been read line by line.

## The test262 tests that do not pass

- annexB/built-ins/RegExp/legacy-accessors/index/prop-desc.js
- annexB/built-ins/RegExp/legacy-accessors/index/this-cross-realm-constructor.js
- annexB/built-ins/RegExp/legacy-accessors/index/this-not-regexp-constructor.js
- annexB/built-ins/RegExp/legacy-accessors/index/this-subclass-constructor.js
- annexB/built-ins/RegExp/legacy-accessors/input/this-cross-realm-constructor.js
- annexB/built-ins/RegExp/legacy-accessors/input/this-not-regexp-constructor.js
- annexB/built-ins/RegExp/legacy-accessors/input/this-subclass-constructor.js
- annexB/built-ins/RegExp/legacy-accessors/lastMatch/prop-desc.js
- annexB/built-ins/RegExp/legacy-accessors/lastMatch/this-cross-realm-constructor.js
- annexB/built-ins/RegExp/legacy-accessors/lastMatch/this-not-regexp-constructor.js
- annexB/built-ins/RegExp/legacy-accessors/lastMatch/this-subclass-constructor.js
- annexB/built-ins/RegExp/legacy-accessors/lastParen/prop-desc.js
- annexB/built-ins/RegExp/legacy-accessors/lastParen/this-cross-realm-constructor.js
- annexB/built-ins/RegExp/legacy-accessors/lastParen/this-not-regexp-constructor.js
- annexB/built-ins/RegExp/legacy-accessors/lastParen/this-subclass-constructor.js
- annexB/built-ins/RegExp/legacy-accessors/leftContext/prop-desc.js
- annexB/built-ins/RegExp/legacy-accessors/leftContext/this-cross-realm-constructor.js
- annexB/built-ins/RegExp/legacy-accessors/leftContext/this-not-regexp-constructor.js
- annexB/built-ins/RegExp/legacy-accessors/leftContext/this-subclass-constructor.js
- annexB/built-ins/RegExp/legacy-accessors/rightContext/prop-desc.js
- annexB/built-ins/RegExp/legacy-accessors/rightContext/this-cross-realm-constructor.js
- annexB/built-ins/RegExp/legacy-accessors/rightContext/this-not-regexp-constructor.js
- annexB/built-ins/RegExp/legacy-accessors/rightContext/this-subclass-constructor.js
- annexB/built-ins/RegExp/prototype/compile/this-cross-realm-instance.js
- annexB/built-ins/RegExp/prototype/compile/this-subclass-instance.js
- annexB/language/function-code/block-decl-nested-blocks-with-fun-decl.js
- built-ins/Array/prototype/concat/arg-length-near-integer-limit.js
- built-ins/DataView/prototype/byteLength/detached-buffer.js
- built-ins/DataView/prototype/byteLength/resizable-array-buffer-auto.js
- built-ins/DataView/prototype/byteLength/resizable-array-buffer-fixed.js
- built-ins/DataView/prototype/byteOffset/detached-buffer.js
- built-ins/DataView/prototype/byteOffset/resizable-array-buffer-auto.js
- built-ins/DataView/prototype/byteOffset/resizable-array-buffer-fixed.js
- built-ins/Error/prototype/stack/getter-cross-realm.js
- built-ins/Error/prototype/stack/getter-data-property-shadows.js
- built-ins/Error/prototype/stack/getter-error-as-prototype.js
- built-ins/Error/prototype/stack/getter-error-instance.js
- built-ins/Error/prototype/stack/getter-error-prototype.js
- built-ins/Error/prototype/stack/getter-foreign-new-target.js
- built-ins/Error/prototype/stack/getter-no-error-data.js
- built-ins/Error/prototype/stack/getter-not-a-constructor.js
- built-ins/Error/prototype/stack/getter-receiver-is-proxy.js
- built-ins/Error/prototype/stack/getter-subclass.js
- built-ins/Error/prototype/stack/getter-this-not-object.js
- built-ins/Error/prototype/stack/instance-no-own-stack.js
- built-ins/Error/prototype/stack/instance-not-enumerable.js
- built-ins/Error/prototype/stack/prop-desc.js
- built-ins/Error/prototype/stack/setter-creates-own-property.js
- built-ins/Error/prototype/stack/setter-cross-realm.js
- built-ins/Error/prototype/stack/setter-delete-round-trip.js
- built-ins/Error/prototype/stack/setter-empty-string.js
- built-ins/Error/prototype/stack/setter-existing-own-property.js
- built-ins/Error/prototype/stack/setter-no-argument.js
- built-ins/Error/prototype/stack/setter-non-error-receiver.js
- built-ins/Error/prototype/stack/setter-non-extensible-receiver.js
- built-ins/Error/prototype/stack/setter-non-string-value.js
- built-ins/Error/prototype/stack/setter-non-writable-stack.js
- built-ins/Error/prototype/stack/setter-not-a-constructor.js
- built-ins/Error/prototype/stack/setter-own-accessor.js
- built-ins/Error/prototype/stack/setter-proxy-trap-rejects.js
- built-ins/Error/prototype/stack/setter-proxy-trap-throws.js
- built-ins/Error/prototype/stack/setter-proxy-wrapping-prototype.js
- built-ins/Error/prototype/stack/setter-receiver-is-null-proto.js
- built-ins/Error/prototype/stack/setter-receiver-is-other-prototype.js
- built-ins/Error/prototype/stack/setter-receiver-is-prototype.js
- built-ins/Error/prototype/stack/setter-receiver-is-proxy.js
- built-ins/Error/prototype/stack/setter-this-not-object.js
- built-ins/Error/prototype/stack/setter-via-assignment.js
- built-ins/Function/internals/Construct/derived-this-uninitialized-realm.js
- built-ins/Function/prototype/arguments/prop-desc.js
- built-ins/Function/prototype/caller/prop-desc.js
- built-ins/Function/prototype/caller-arguments/accessor-properties.js
- built-ins/Function/prototype/toString/built-in-function-object.js
- built-ins/Iterator/concat/underlying-iterator-not-closed-when-step-throws.js
- built-ins/ShadowRealm/prototype/evaluate/globalthis-ordinary-object.js
- built-ins/ShadowRealm/prototype/importValue/throws-if-exportname-not-string.js
- built-ins/ThrowTypeError/unique-per-realm-function-proto.js
- built-ins/TypedArrayConstructors/internals/Set/immutable-buffer-key-is-canonical-non-strict.js
- built-ins/TypedArrayConstructors/internals/Set/immutable-buffer-key-is-canonical-prototype-chain-non-strict.js
- built-ins/TypedArrayConstructors/internals/Set/immutable-buffer-key-is-canonical-prototype-chain-strict.js
- built-ins/TypedArrayConstructors/internals/Set/immutable-buffer-key-is-canonical-strict.js
- built-ins/Uint8Array/prototype/setFromBase64/trailing-garbage.js
- language/destructuring/binding/keyed-destructuring-property-reference-target-evaluation-order-with-bindings.js
- language/eval-code/direct/non-definable-function-with-function.js
- language/eval-code/direct/non-definable-function-with-variable.js
- language/eval-code/indirect/non-definable-function-with-function.js
- language/eval-code/indirect/non-definable-function-with-variable.js
- language/expressions/assignment/S11.13.1_A5_T1.js
- language/expressions/assignment/S11.13.1_A5_T2.js
- language/expressions/assignment/S11.13.1_A5_T3.js
- language/expressions/assignment/S11.13.1_A6_T1.js
- language/expressions/assignment/S11.13.1_A6_T2.js
- language/expressions/assignment/S11.13.1_A6_T3.js
- language/expressions/call/tco-call-args.js
- language/expressions/call/tco-member-args.js
- language/expressions/call/tco-non-eval-function-dynamic.js
- language/expressions/call/tco-non-eval-function.js
- language/expressions/call/tco-non-eval-global.js
- language/expressions/call/tco-non-eval-with.js
- language/expressions/class/decorator/syntax/class-valid/decorator-member-expr-private-identifier.js
- language/expressions/class/decorator/syntax/valid/decorator-call-expr-identifier-reference-yield.js
- language/expressions/class/decorator/syntax/valid/decorator-call-expr-identifier-reference.js
- language/expressions/class/decorator/syntax/valid/decorator-member-expr-decorator-member-expr.js
- language/expressions/class/decorator/syntax/valid/decorator-member-expr-identifier-reference-yield.js
- language/expressions/class/decorator/syntax/valid/decorator-member-expr-identifier-reference.js
- language/expressions/class/decorator/syntax/valid/decorator-parenthesized-expr-identifier-reference-yield.js
- language/expressions/class/decorator/syntax/valid/decorator-parenthesized-expr-identifier-reference.js
- language/expressions/coalesce/tco-pos-null.js
- language/expressions/coalesce/tco-pos-undefined.js
- language/expressions/comma/tco-final.js
- language/expressions/compound-assignment/S11.13.2_A5.10_T1.js
- language/expressions/compound-assignment/S11.13.2_A5.10_T2.js
- language/expressions/compound-assignment/S11.13.2_A5.10_T3.js
- language/expressions/compound-assignment/S11.13.2_A5.11_T1.js
- language/expressions/compound-assignment/S11.13.2_A5.11_T2.js
- language/expressions/compound-assignment/S11.13.2_A5.11_T3.js
- language/expressions/compound-assignment/S11.13.2_A5.1_T1.js
- language/expressions/compound-assignment/S11.13.2_A5.1_T2.js
- language/expressions/compound-assignment/S11.13.2_A5.1_T3.js
- language/expressions/compound-assignment/S11.13.2_A5.2_T1.js
- language/expressions/compound-assignment/S11.13.2_A5.2_T2.js
- language/expressions/compound-assignment/S11.13.2_A5.2_T3.js
- language/expressions/compound-assignment/S11.13.2_A5.3_T1.js
- language/expressions/compound-assignment/S11.13.2_A5.3_T2.js
- language/expressions/compound-assignment/S11.13.2_A5.3_T3.js
- language/expressions/compound-assignment/S11.13.2_A5.4_T1.js
- language/expressions/compound-assignment/S11.13.2_A5.4_T2.js
- language/expressions/compound-assignment/S11.13.2_A5.4_T3.js
- language/expressions/compound-assignment/S11.13.2_A5.5_T1.js
- language/expressions/compound-assignment/S11.13.2_A5.5_T2.js
- language/expressions/compound-assignment/S11.13.2_A5.5_T3.js
- language/expressions/compound-assignment/S11.13.2_A5.6_T1.js
- language/expressions/compound-assignment/S11.13.2_A5.6_T2.js
- language/expressions/compound-assignment/S11.13.2_A5.6_T3.js
- language/expressions/compound-assignment/S11.13.2_A5.7_T1.js
- language/expressions/compound-assignment/S11.13.2_A5.7_T2.js
- language/expressions/compound-assignment/S11.13.2_A5.7_T3.js
- language/expressions/compound-assignment/S11.13.2_A5.8_T1.js
- language/expressions/compound-assignment/S11.13.2_A5.8_T2.js
- language/expressions/compound-assignment/S11.13.2_A5.8_T3.js
- language/expressions/compound-assignment/S11.13.2_A5.9_T1.js
- language/expressions/compound-assignment/S11.13.2_A5.9_T2.js
- language/expressions/compound-assignment/S11.13.2_A5.9_T3.js
- language/expressions/compound-assignment/S11.13.2_A6.10_T1.js
- language/expressions/compound-assignment/S11.13.2_A6.11_T1.js
- language/expressions/compound-assignment/S11.13.2_A6.1_T1.js
- language/expressions/compound-assignment/S11.13.2_A6.2_T1.js
- language/expressions/compound-assignment/S11.13.2_A6.3_T1.js
- language/expressions/compound-assignment/S11.13.2_A6.4_T1.js
- language/expressions/compound-assignment/S11.13.2_A6.5_T1.js
- language/expressions/compound-assignment/S11.13.2_A6.6_T1.js
- language/expressions/compound-assignment/S11.13.2_A6.7_T1.js
- language/expressions/compound-assignment/S11.13.2_A6.8_T1.js
- language/expressions/compound-assignment/S11.13.2_A6.9_T1.js
- language/expressions/compound-assignment/left-hand-side-property-reference-topropertykey-once-add.js
- language/expressions/compound-assignment/left-hand-side-property-reference-topropertykey-once-bitand.js
- language/expressions/compound-assignment/left-hand-side-property-reference-topropertykey-once-bitor.js
- language/expressions/compound-assignment/left-hand-side-property-reference-topropertykey-once-bitxor.js
- language/expressions/compound-assignment/left-hand-side-property-reference-topropertykey-once-div.js
- language/expressions/compound-assignment/left-hand-side-property-reference-topropertykey-once-exp.js
- language/expressions/compound-assignment/left-hand-side-property-reference-topropertykey-once-lshift.js
- language/expressions/compound-assignment/left-hand-side-property-reference-topropertykey-once-mod.js
- language/expressions/compound-assignment/left-hand-side-property-reference-topropertykey-once-mult.js
- language/expressions/compound-assignment/left-hand-side-property-reference-topropertykey-once-rshift.js
- language/expressions/compound-assignment/left-hand-side-property-reference-topropertykey-once-srshift.js
- language/expressions/compound-assignment/left-hand-side-property-reference-topropertykey-once-sub.js
- language/expressions/conditional/tco-cond.js
- language/expressions/conditional/tco-pos.js
- language/expressions/logical-and/tco-right.js
- language/expressions/logical-assignment/lgcl-and-assignment-operator-topropertykey-once.js
- language/expressions/logical-assignment/lgcl-nullish-assignment-operator-topropertykey-once.js
- language/expressions/logical-assignment/lgcl-or-assignment-operator-topropertykey-once.js
- language/expressions/logical-or/tco-right.js
- language/expressions/postfix-decrement/S11.3.2_A5_T1.js
- language/expressions/postfix-decrement/S11.3.2_A5_T2.js
- language/expressions/postfix-decrement/S11.3.2_A5_T3.js
- language/expressions/postfix-decrement/S11.3.2_A6_T3.js
- language/expressions/postfix-increment/S11.3.1_A5_T1.js
- language/expressions/postfix-increment/S11.3.1_A5_T2.js
- language/expressions/postfix-increment/S11.3.1_A5_T3.js
- language/expressions/postfix-increment/S11.3.1_A6_T3.js
- language/expressions/prefix-decrement/S11.4.5_A5_T1.js
- language/expressions/prefix-decrement/S11.4.5_A5_T2.js
- language/expressions/prefix-decrement/S11.4.5_A5_T3.js
- language/expressions/prefix-decrement/S11.4.5_A6_T3.js
- language/expressions/prefix-increment/S11.4.4_A5_T1.js
- language/expressions/prefix-increment/S11.4.4_A5_T2.js
- language/expressions/prefix-increment/S11.4.4_A5_T3.js
- language/expressions/prefix-increment/S11.4.4_A6_T3.js
- language/expressions/tagged-template/tco-call.js
- language/expressions/tagged-template/tco-member.js
- language/expressions/tco-pos.js
- language/global-code/script-decl-func-err-non-configurable.js
- language/global-code/script-decl-var-collision.js
- language/identifier-resolution/assign-to-global-undefined.js
- language/module-code/ambiguous-export-bindings/namespace-unambiguous-if-import-source-and-export.js
- language/module-code/source-phase-import/reexport-source-binding-named-import.js
- language/module-code/source-phase-import/reexport-source-binding-namespace-get.js
- language/statements/block/tco-stmt-list.js
- language/statements/block/tco-stmt.js
- language/statements/class/decorator/syntax/class-valid/decorator-member-expr-private-identifier.js
- language/statements/class/decorator/syntax/valid/class-element-decorator-call-expr-identifier-reference.js
- language/statements/class/decorator/syntax/valid/class-element-decorator-member-expr-decorator-member-expr.js
- language/statements/class/decorator/syntax/valid/class-element-decorator-member-expr-identifier-reference.js
- language/statements/class/decorator/syntax/valid/class-element-decorator-parenthesized-expr-identifier-reference.js
- language/statements/class/decorator/syntax/valid/decorator-call-expr-identifier-reference-yield.js
- language/statements/class/decorator/syntax/valid/decorator-call-expr-identifier-reference.js
- language/statements/class/decorator/syntax/valid/decorator-member-expr-decorator-member-expr.js
- language/statements/class/decorator/syntax/valid/decorator-member-expr-identifier-reference-yield.js
- language/statements/class/decorator/syntax/valid/decorator-member-expr-identifier-reference.js
- language/statements/class/decorator/syntax/valid/decorator-parenthesized-expr-identifier-reference-yield.js
- language/statements/class/decorator/syntax/valid/decorator-parenthesized-expr-identifier-reference.js
- language/statements/class/elements/arrow-body-arguments-label.js
- language/statements/class/static-init-arguments-label.js
- language/statements/do-while/tco-body.js
- language/statements/for/tco-const-body.js
- language/statements/for/tco-let-body.js
- language/statements/for/tco-lhs-body.js
- language/statements/for/tco-var-body.js
- language/statements/if/tco-else-body.js
- language/statements/if/tco-if-body.js
- language/statements/labeled/tco.js
- language/statements/return/tco.js
- language/statements/switch/tco-case-body-dflt.js
- language/statements/switch/tco-case-body.js
- language/statements/switch/tco-dftl-body.js
- language/statements/try/tco-catch-finally.js
- language/statements/try/tco-catch.js
- language/statements/try/tco-finally.js
- language/statements/variable/binding-resolution.js
- language/statements/while/tco-body.js
- language/statements/with/get-binding-value-call-with-proxy-env.js
- language/statements/with/get-binding-value-idref-with-proxy-env.js
- language/statements/with/get-mutable-binding-binding-deleted-in-get-unscopables-strict-mode.js
- language/statements/with/set-mutable-binding-binding-deleted-in-get-unscopables-strict-mode.js
- language/statements/with/set-mutable-binding-binding-deleted-with-typed-array-in-proto-chain-strict-mode.js
- language/statements/with/set-mutable-binding-idref-compound-assign-with-proxy-env.js
- language/statements/with/set-mutable-binding-idref-with-proxy-env.js
- language/statements/with/unscopables-inc-dec.js
- staging/sm/Function/function-caller-restrictions.js
- staging/sm/TypedArray/seal-and-freeze.js
- staging/sm/TypedArray/test-integrity-level.js
- staging/sm/class/superPropOrdering.js
- staging/sm/expressions/short-circuit-compound-assignment-property-key-evaluation.js
- staging/sm/statements/property-reference-self-assignment.js
- staging/source-phase-imports/module-source-prototype-chain.js
