#!/bin/sh
# Builds the C++ originals as separate programs that the differential tests compare with.
# usage: build.sh <v8 checkout> <llvm-libc checkout>     (output: out/oracle/)
set -e
here=$(dirname "$(readlink -f "$0")")
out=$here/../../../out/oracle
mkdir -p "$out/inc/src/base"
# The two headers of V8 that rapidhash includes, reduced to what it uses.
printf '#pragma once\n#define DCHECK_EQ(a, b) ((void)0)\n#define DCHECK(a) ((void)0)\n' > "$out/inc/src/base/logging.h"
printf '#pragma once\nnamespace v8::base::bits { inline int CountPopulation(unsigned long long x) { return __builtin_popcountll(x); } }\n' > "$out/inc/src/base/bits.h"
clang++ -std=c++20 -O2 -I"$out/inc" -I"$1" "$here/hash.cc" -o "$out/hash"
# V8's own ieee754.cc, for its inverse hyperbolic functions.
mkdir -p "$out/libc/third_party/llvm-libc/src/shared"
echo "#include \"$(readlink -f "$2")/shared/math.h\"" > "$out/libc/third_party/llvm-libc/src/shared/math.h"
clang++ -std=c++20 -O2 -DLIBC_NAMESPACE=__llvm_libc_v8 -I"$2" -I"$out/libc" -I"$1" -I"$1/include" "$here/libm.cc" "$1/src/base/ieee754.cc" -o "$out/libm"
