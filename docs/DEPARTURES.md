# Departures from V8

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
