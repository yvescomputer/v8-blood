#!/usr/bin/env bash
# Compares every form of every x64 instruction with LLVM's assembler. Optional argument: how many differing forms to print (60).
set -eu
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)
cd "$root"
ulimit -s 65536
dump=src/codegen/x64/zz_oracle_tests.blood
trap 'rm -f "$dump"' EXIT
python3 "$here/forms.py"
timeout 600 blood test "$dump" -k "zz oracle" --show-output --timeout 300 > out/codegen/oracle.txt 2>&1 || { tail -5 out/codegen/oracle.txt; exit 1; }
timeout 600 python3 "$here/compare.py" "${1:-60}"
