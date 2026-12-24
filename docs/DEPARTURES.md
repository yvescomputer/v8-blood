# Departures from V8

## Heap
- No scavenger, no semi-spaces, no evacuation. The pinned V8 (9fc97780) has no MinorMS, only a copying scavenger. Values sit in
  Blood locals that are found by a conservative scan, so objects cannot move. The young generation is kept by sticky mark bits
  instead (Oilpan's `StickyUnmark` scheme, `heap/cppgc-internal`): a minor GC starts from roots plus remembered old objects.
- One reserved region per isolate; page metadata and mark bitmaps live in side tables indexed by page number.
- The remembered set records whole old objects (one bit in a side table plus a list), not slots.
- Ephemerons are iterated to a fixpoint without V8's linear fallback. The list of dirty finalization registries is strong.
- Marking and sweeping run on the calling thread, stop-the-world. No concurrent or incremental marking, no black allocation.
- No pointer compression, sandbox, external pointer tables, read-only heap sharing or shared heap.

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
  advance, and the double string cache stores the halves of a double as Smis.
- Hash tables: rehashing copies. SmallOrderedHashMap/Set and OrderedNameDictionary are left out.
- Optimized code: dependent code marks a flag in the Code object. There is no JS dispatch table (the slot is 0), no
  bytecode flushing and no bytecode wrapper object. LoadHandler has a fixed size.
- Accessors of the runtime (`length` of arrays and so on) are AccessorInfo objects that name a function by a Smi id.
- Lookups know no interceptors and no Wasm objects. Access checks compare security tokens; a denied access or an access
  check callback traps as unimplemented, and so do ShadowRealm's wrapped functions and module namespaces.
- `Object.assign` and spread use the general path (`copy_data_properties`), not FastAssign.
- A failed store to a private member always throws. Context lookup traps where debug-evaluate's block lists would be used.
- Error objects do not capture stack traces before there are frames.
- `expected_properties` counts only what the shared function info already knows; nothing is compiled for it.

## Numbers, BigInts, dates, JSON

- **Math functions.** V8 16.2 takes sin, cos, tan, asin, acos, atan, atan2, exp, expm1, log, log1p, log2, log10,
  cbrt, sinh, cosh, tanh and pow from LLVM libc, not fdlibm; only acosh, asinh and atanh are still fdlibm's. So
  `src/third_party/llvm_libc` ports LLVM libc, on its path without fused multiply-add. All but atan and atan2 are
  correctly rounded, so the path makes no difference to their results. Node 26 has V8 14.6, from
  before that change: it differs by up to 4 units in the last place for some arguments. LLVM libc's error handling (errno, floating-point
  exceptions) and rounding modes other than to nearest are left out.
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
