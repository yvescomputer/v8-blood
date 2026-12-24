# V8 in Blood: architecture contract

Status: normative. Reference source: `~/Projects/v8-blood-refs/v8` (commit 9fc97780). Port V8's algorithms and
structure; depart from it only where this file says so or Blood forces it, and record each departure in `docs/DEPARTURES.md`.
Blood 0.0.22. Reference: `~/Projects/v8-blood-refs/blood/docs/guide`, `.../skills/blood`, `blood guide <topic>`.

## Proven by probe (2026-12-24)
mmap+mprotect RX code runs through `@indirect` extern fns; `@c_fn` functions are callable from generated code and can
re-enter it by nesting `provide { std.Unsafe } { provide { Sys } { .. } }`; raw u64 load/store through
`std.ffi.Ptr/MutPtr` in a `match`-dispatched loop runs ~1.2G ops/s; `f64.to_bits` / `std.f64.from_bits` work.

## Layout of the repo
One package `v8`. `src/<v8 dir>/` mirrors V8's `src/`; namespace `v8.<dir>`. Tests sit beside code in `*_tests.blood`.
Every ported file starts with `/// Port of V8 src/<path>[, src/<path>...]`. No C, C++ or other-language engine code.

## Values (no pointer compression, 64-bit)
- `v8.objects.Val` = `@repr(transparent) @derive(Copy, Eq)` over u64. Smi: low 32 bits zero, signed 32-bit payload in the
  high half. Heap object: address | 1. Everything not Smi and not |1 is a bug.
- Heap objects are 8-byte aligned, word 0 is the tagged Map. Doubles outside Smi range, and -0, are HeapNumbers.
- `Undefined, Null, True, False, TheHole, Exception, ...` are Oddball/Hole objects in the read-only root table.

## Isolate
`v8.execution.Iso` = Copy wrapper over the address of an mmap'd block (roots table, builtin entry table, pending
exception, heap state, register-stack bounds). It is passed explicitly as the first parameter. No global state.

## Heap and rooting
- Mark-sweep, non-moving, segregated free lists in 256 KiB pages plus large-object space; generational via V8's MinorMS
  scheme (young pages, mark bits, remembered set, write barrier). Compaction is a later stage, with pinning.
- The native stack is scanned CONSERVATIVELY (V8 has the same mode: conservative stack scanning). A generated stub spills
  callee-saved registers first. So `Val`s may live in Blood locals and params with no handles. They must NOT be stored in Blood
  `Vec`/`Map`/`Box` across an allocation; use a FixedArray, or a registered `RootList`.
- Interior pointers from the native stack keep their object alive. The JS register stack is scanned precisely.
- Every tagged store into a heap object goes through `v8.heap.store_field(iso, obj, off, val)` (write barrier).

## Exceptions
Throwing functions are `fails { v8.execution.JsThrow }` (unit struct); the value sits in the isolate's pending exception.
At `@c_fn` boundaries a throw becomes the `Exception` sentinel return value. Internal invariant failures trap.

## Execution
- Ignition: V8's register bytecode set, encodings (wide/extra-wide), accumulator, constant pool, handler table, source
  positions. JS frames live on an mmap'd register stack separate from the native stack; JS-to-JS calls do not recurse
  natively. Generators copy their frame to the heap as V8 does.
- Builtins: `@c_fn("v8b_<Name>") fn(iso: u64, argc: u64, args: u64) -> u64`; args points at receiver, then arguments;
  new.target and target are in isolate slots. Called through the isolate's builtin entry table.
- Maps with transitions, descriptor arrays, dictionary mode, elements kinds, feedback vectors and ICs as in V8.
- Tiers: Ignition, Sparkplug, Maglev, Turboshaft/TurboFan. JIT frames keep the interpreter's register-stack layout, so
  tier-up, OSR and deopt exchange a frame without translation except for values held in machine registers. x64 first; other
  backends follow behind the same assembler interface.

## Front end (independent of the heap)
- `v8.parsing` turns source (`view [u16]` or Latin-1 `view [u8]`) into `v8.ast.Ast`: nodes in `Vec`s addressed by u32 ids,
  strings interned in an `AstStrings` table of u32 ids. No `Val` anywhere. Scope analysis and preparser included.
- Errors are V8's message templates (`src/common/message-template.h`) with positions, so error text matches V8.
- `v8.regexp`, `v8.bigint`, `v8.numbers` and `v8.codegen` (assembler) work on plain slices and Blood types, no `Val`.

## Code rules
- `std.Map` has a predictable hash: use `std.SecureMap` for keys that scripts control.
- `@overflow(wrap)` only where JS or V8 semantics wrap. Do not silence traps to get a test green.
- No stubs that pretend: unimplemented paths trap with `unimplemented: <what>` and are listed as such in the ledger.
- `docs/LEDGER.tsv` tracks every V8 source file: `path lines status blood_file note`; status is
  `todo | partial | done | n/a`. `done` means every behaviour of the file is ported and tested.

## Oracles
Local Node 26 (real V8) for differential tests; test262 at `~/Projects/v8-blood-refs/test262`; V8's own
`test/mjsunit` and `test/cctest` in the reference clone.
