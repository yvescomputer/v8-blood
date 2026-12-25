# V8 in Blood

A JavaScript engine: V8, rewritten in [Blood](https://blood-lang.org/). It has V8's parser, bytecode, interpreter, inline caches, builtins and regexp engine, and an
optimizing compiler of its own that makes x64 machine code.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/speed-dark.svg">
  <img alt="Running time of 14 small benchmarks and 12 npm libraries as a multiple of node, with the interpreter only and with the new compiler" src="docs/images/speed-light.svg">
</picture>

- **Small benchmarks:** level with node, 0.93x its time on average over 14 programs.
- **Real libraries:** still slower than node. TypeScript, Prettier, Lodash and nine others take 1.95x its time on average once warm, and 1.5x for the first round.
- **Correct:** it passes 50,429 of the 50,675 [test262](https://github.com/tc39/test262) tests it runs. V8's own status file expects the other 246 to fail or skips them.

Measured on a Ryzen 9 9950X3D against Node 26.15.1. All numbers, and how to get them yourself, are in [docs/STATUS.md](docs/STATUS.md).

This is an experiment, not something to run in production. It hasn't had a security review, so don't give it code you don't trust.

## Try it

You need x64 Linux, Python 3, [Blood](https://blood-lang.org/) 0.0.22, and clang and llvm-link of LLVM 23.

```sh
git clone https://github.com/yvescomputer/v8-blood
cd v8-blood
python3 tools/build/release.py --pgo -o out/d8    # about 90 seconds
echo 'print([3, 1, 2].toSorted(), 2n ** 100n)' > hello.js
out/d8 hello.js
```

Without `--pgo` the build takes about 30 seconds and the result is some 10 % slower. With `--plain` it needs no LLVM and is slower still.
`out/d8` takes many of V8's flags: `--jitless` interprets everything, `--trace-opt` and `--trace-deopt` show what the compiler does.

## What works and what doesn't

| | |
|---|---|
| Language | ECMAScript as V8 has it, with modules, generators, async functions, classes and private members |
| Builtins | all of ECMAScript, with Temporal, Atomics and shared memory |
| Regexps | V8's backtracking and linear engines, with machine code |
| Execution | the Ignition interpreter, and one optimizing compiler with inlining, escape analysis, deoptimization and on-stack replacement |
| Memory | a generational mark-sweep collector that doesn't move objects |
| **Missing** | `Intl`, WebAssembly, the debugger, snapshots, V8's C++ API, and compilers for anything but x64 |

So it isn't all of V8. Of the 3,307 source files that [docs/LEDGER.tsv](docs/LEDGER.tsv) follows, 638 are ported, 423 in part, 102 have no use here and 2,144 are not ported, among them WebAssembly, Turbofan and
all other processors. V8's Sparkplug, Maglev and Turbofan are replaced by a single compiler written for this project.

## How it was made

Claude wrote it, Anthropic's coding agent, in about a day and a half in December 2026, with a person giving the direction. V8's source was the reference, and Node and V8's own tests
were the judges. The history here is the real one, commit by commit.

## Reading the code

About 157,000 lines of Blood, some of them generated tables, and 45,000 lines of tests. The folders in `src/` are V8's.

| | |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | how values, the heap, exceptions and the compiler are laid out |
| [docs/DEPARTURES.md](docs/DEPARTURES.md) | everything that is done in another way than in V8, and why |
| [docs/BLOOD_NOTES.md](docs/BLOOD_NOTES.md) | what we learned about writing fast Blood |
| `src/interpreter`, `src/ic` | the interpreter and the inline caches |
| `src/maglev` | the optimizing compiler |
| `src/heap` | the garbage collector |

## Tests

```sh
blood test --timeout 300                      # 1,094 unit tests
python3 tools/compiler/run.py                 # programs in six modes of the compiler and the collector
python3 tools/libraries/run.py --check        # 12 npm libraries must give node's results
python3 tools/fuzz/fuzz.py 1 200              # random programs, compared with node
V8=~/v8 python3 tools/mjsunit/run.py          # V8's tests, from a checkout of V8
V8=~/v8 TEST262=~/test262 node tools/test262.mjs -j 16
```

## Licence

BSD-3-Clause like V8, from which this is derived: see [LICENSE](LICENSE), [LICENSE.v8](LICENSE.v8) and the notices of other parts in [licenses/](licenses/README.md).
This project is not made or endorsed by Google, the V8 team or the makers of Blood.
