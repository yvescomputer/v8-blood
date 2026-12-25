V8 in Blood is derived from V8 and has V8's licence, BSD-3-Clause: `LICENSE`, and V8's own file `LICENSE.v8`. Parts of it come from others, as in V8:

| part | from | licence |
|---|---|---|
| `src/base/ieee754.blood` | fdlibm | `fdlibm.txt` |
| `src/codegen/x64` (the assembler) | Strongtalk, by way of V8 | `strongtalk.txt` |
| `src/third_party/fast_float` | fast_float, by its authors | Boost, `boost.txt` (one of the three to choose from) |
| `src/third_party/dragonbox` | dragonbox, by Junekey Jeon | Boost, `boost.txt` (one of the two to choose from) |
| `src/third_party/rapidhash` | rapidhash, by Nicolas De Carli | `rapidhash.txt` |
| halfsiphash in `src/numbers` and `src/objects` | SipHash | `siphash.txt` |
| UTF-8 decoding in `src/strings` | Björn Höhrmann's decoder | `utf8-decoder.txt` |
| tables in `src/regexp/unicode_data.blood`, `src/strings/*tables*` | the Unicode Character Database | `unicode.txt` |
