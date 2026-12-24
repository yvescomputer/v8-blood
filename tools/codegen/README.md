# Checking the x64 assembler against LLVM

`compare_with_llvm.sh [N]` needs `blood`, `python3`, `llvm-mc` and `llvm-objdump` (23 was used).

1. `forms.py` reads `methods.json` (each public instruction method of `Assembler` with its C++ parameter types) and writes a test that
   assembles every form with up to 150 combinations of operands and prints the bytes. The script deletes that test at the end.
2. `compare.py` writes the same instructions as AT&T text, assembles them with `llvm-mc` and compares. Where the bytes differ it
   disassembles both. The totals are: cases, equal, another encoding of the same instruction, different (`mis`), and refused by LLVM (`noref`).
   Up to N forms of the last two kinds are printed, and the script's result is in `out/codegen/result.json`.

The tests in `src/codegen/x64/assembler_forms{0,1,2}_tests.blood` hold hashes of the bytes that this comparison has accepted. A method that is new or
gets other parameters has to be entered in `methods.json` by hand.
