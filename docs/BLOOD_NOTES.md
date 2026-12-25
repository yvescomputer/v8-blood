# Notes on writing Blood 0.0.22

What the stages so far ran into, with the way around it.

## Toolchain
- `export PATH="$HOME/.blood/bin:$PATH" BLOOD_JOBS=4`, and `ulimit -s 65536` for tests and tools.
- Run `blood check` before `blood test`: one broken file refuses every test. `--all-errors` prints more than one error per phase.
- `blood check` also reads `out/`, so put no `.blood` files there. It refuses a package that contains a symlink.
- `blood test -k TEXT` matches a case-sensitive part of the test's name, not a regex and not a file. A FILE argument selects by file.
  `--exact` needs `-k`. `--all-reaching` runs everything. A test times out after 30 s; `--timeout 300` changes that.
- `blood fmt` does not exist yet. `blood lint --fix` adds `@derive(Copy)` and nothing else.
- `blood lint` reports `unwired_export` for a public function that only tests call, and `assertless_test` for a test whose assertions are in a
  helper with `v8.base.check` or an `assert` of its own. Both are expected here until the later stages exist.
- `blood lint` warns about `conditional_assert` when a test asserts only inside a closure: let the helper return a bool and assert that.
- Replacing a binary that still runs fails with "Text file busy".
- zsh: quote globs (`--include='*.blood'`), write `${b}:src` and not `$b:src`, and remember that variables are not split into words.

## Names
- `scope`, `region` and `recur` are keywords. Methods cannot be called `copy` or `clone`; use `duplicate`.
- A name exists once per namespace, and a namespace spans directories. The runtime (`v8`) and its test helpers share one.
- A function without a modifier is visible in its whole namespace; `priv` limits a method to the file. Struct fields need `pub` to be read or set
  from another namespace.

## Strings and text
- `$x` and `${e}` interpolate; `$$` is a dollar sign. `{name}` is plain text.
- The closing `"""` of a block string starts its line.
- `str` has no `+`. `Vec` has no `join` (`std.text.join`), slices have no `contains`, ranges have no `any`.
- `Bytes` has no `[]`: use `.byte(i)` or `.view_of()`. `b""` is ambiguous for a generic slice: `let empty: Vec<u8> = []`.
- `str` fields have to be cloned to be returned. `text.find` fails with `NotFound`: `?? default`. `std.text.Char` has no `Show`.

## Literals and types
- A literal needs a slot type or a suffix on the first element: `[(0u64, 1)]`, `[0.0f64, 1.0]`, `0..5u64`. The same goes for an integer in an `if` inside an
  interpolation. `'c'.to_u16()` is refused.
- A shift amount has the type of the left operand.
- There is no u128 (`mul_wide` gives `.lo` and `.hi`), no hexadecimal float (`f64.from_bits`), and no value for an enum's variants.
- Struct field defaults are literals only. Constants cannot hold slices, or structs with slice fields: use tuples of scalars.
- `.Variant` and `.None` need an expected type in every branch. For a generic `T` write `Option<T>`, not `T?`.
- There is no tuple assignment, no pattern for arrays, slices or ranges in `match`, and no argument label at a call.
- A struct with a `str` cannot derive `Copy`. The base of a struct update comes last: `T { a: x, ..BASE }`.
- An `if` whose branches are a slice of `s` and `s` itself does not type.

## Arithmetic
- Overflow traps, also in release builds. `@overflow(wrap)` changes that for one function and not for those it calls; `wrapping_*` for one operation.
- Conversions between integers wrap or truncate without a word: `.to_u8()` needs an explicit check of the range. Float to integer saturates, NaN gives 0.

## Generics and traits
- With several bounds call `Trait.method<C>(..)`. One bound does not satisfy another. Trait methods cannot have `requires`; constants can be used in it.
- A value taken out of a borrowed container in generic code needs `.clone()` with `Copy + Clone`.
- A generic call whose type is not inferred needs it: `fatal<()>("..")`.
- `.loc()` can be ambiguous on a concrete type; call another method of the trait.

## Closures
- A closure is a literal at a call. A stored callback is a field of type `fn(..)` holding a `priv fn`; copy it to a local before calling it.
- A closure without captures at an `extern service` parameter becomes a C function, and an identity `@c_fn` gives its address back: `Sys.entry` and
  `Sys.runtime_entry` make the entries of builtins like that. The body may use `Sys` and `std.Unsafe`, not `fails`.
- A callback type that must not let its argument escape is `|[u8]| -> T from {}`.
- Two closures of one call cannot both use `mut p`: move the code into a function that owns `p`.

## Effects and errors
- `needs` comes before `fails`. `try` on a function that cannot fail is an error.
- `catch` names the failure and covers all of them (`_ => ?`); `_ =>` alone gives the lint `silent_catch`. A failing call in tail position needs `?`.
- The last expression of a function without a result must not have a value: `let _ = f()`.
- Only tests and `main` can `provide { std.Unsafe }`. Nest the rest inside: `provide { std.Unsafe } { provide { Sys } { .. } }`.
- `std.sys.Stdio` next to extern services gives "unsupported construct". `std.SecureMap.new()` needs `std.sys.Random`.
- A `@c_fn` export is kept only when a root refers to it: `if false { let _ = f(0) }`.
- A `@c_fn` function is for C only: Blood code may not call it. Machine code gets the address of one from the service declaration (`src/base/memory.blood`).
- `provide { std.Unsafe }` may only be opened by `main`, tests and functions for C that have no `needs`.
- Machine code is called through an extern service method with `@indirect`, whose first argument is the address.

## Borrowing
- A field of `p` cannot be passed to a method that takes `mut p` (`aliased_call_arguments`): copy it to a local first.
- `Vec.pop` fails with `NotFound`. There is no `while let`: `while expr is .Some(x)`. A search loop is `for .. { break x } else { y }`.

- `std.os.args()` leaves out the program's own name. `std.Map.get` fails with `NotFound`.
- `provide { std.Unsafe }` can only be opened by `main`, a test, or an `@export`/`@c_fn` function. A new thread starts in such a function.
- A parameter of type `() -> bool` takes a closure that uses effects of the caller. Pure code (the regexp interpreter) asks for interrupts that way.
- `try` cannot stand before an `if { .. }`, and `.None` in a branch needs a variable with a type.
- A range that ends in a struct literal, `1..Val { bits: x }.usmi()`, does not parse before the `{` of a loop: use a local.
- Every file of `namespace v8` shares its names: before a merge, `blood check --all-errors` lists the names that two branches both added.

## Raw memory and the collector
- There is no public function that makes a slice from an address. `src/base/views.blood` has the way around: an `@indirect` service operation whose closure
  parameter takes a slice is called by C with a pointer and a length, and the "C" is a `@c_fn` that passes on the address it got.
- Two views of which one is `mut`: make the mutable one innermost, or the closure in between captures it (`view_escapes`).
- The conservative scan sees the stack and registers. Values in a Blood `Vec` are invisible to it: use `RootList` or the register stack.
- A stack overflow is a plain SIGSEGV, and `std` cannot tell how much stack is left. Count the depth, use an explicit stack, or ask `v8.current_sp`.

## Tests and debugging
- `assert` takes no message, and `std.test.assert_eq` prints only the label.
- A pure function cannot write to stderr (any I/O needs a capability), so `v8.base.fatal` and `check` say nothing in a release build. `--symbols` gives the
  trap a backtrace with names, and `blood test --dev` prints the message. The runtime's `v8.fatal` has `Sys` and always writes its message.
- `dbg(x)` moves a read parameter (`dbg(x.clone())`), prints only with `--show-output`, and is removed from release builds.

## Speed
- A parameter `mut [i32]` is about 15 % faster than `mut Vec<i32>` in a hot loop.
- A release build puts every function into one of 256 shards by the hash of its name, and gives a shard copies of at most 40 small unmarked functions of other
  shards, those of its own namespace first. When hundreds of small closures (`|i, a| js(i, try f(i, a))`) are in reach, they fill that pool and
  `std.ffi.MutPtr.read` is a call in the hottest loop: the interpreter was 3 to 4 times slower without a change to it. A function that has an owning
  `fn` type in its signature is not a candidate, which is why `js` has the parameter `_out_of_line: Option<fn(u64) -> u64>`.
- `blood build --emit ir -o DIR` writes the LLVM IR of all shards, with a `bootstrap.sh` that compiles it with clang alone. `tools/build/release.py`
  uses it: linked into one module the shards and their limit of 40 are gone, and every step below can be done without a change to Blood or the sources.
  Geometric mean of `tools/bench` against `node --jitless`, one after the other:
  | step | |
  |---|---:|
  | `blood build --release` with marked sources (now `--plain`) | 1.78 |
  | no test for null in `std.ffi.MutPtr.read` and `write`, one module, first quick paths in the ICs | 1.30 |
  | counts from `tools/build/training` (`--pgo`) | 1.18 |
  | no added marks; doubles, typed arrays and `instanceof` without calls | 1.08 |
  | the dispatch copied into every handler, without a test of its range | 1.00 |
- Extra `@inline(never)` marks help only the shards. In one module they cost 5 to 15 % of the instructions.
- Blood gives a `match` over a `u8` to LLVM as a switch over an `i8`. If all 256 values have an arm, the jump has no test of its range; `_` does not
  count. Ranges are no patterns: the values have to be written out. By default LLVM does not copy such a large jump into its predecessors
  (`-tail-dup-pred-size`, `-tail-dup-succ-size`).
- `blood build --pgo`, `--lto` and `BLOOD_CPU`: only `--pgo` changes the program.
- How much native stack a function takes depends on what is inlined into it. A recursion that is limited by a count and not by `stack_check` needs
  `@inline(never)` on what it calls; `tools/deep_nesting.py` and `tools/deep_regexp.js` look for overflows.
- Without `perf`, count instructions (`perf_event_open`) to compare two builds: they vary by less than 0.1 % when other programs run, times by 10 %.
- `@inline(always)` works across shards; plain `@inline` is a hint.
