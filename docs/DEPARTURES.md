# Departures from V8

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
