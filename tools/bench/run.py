#!/usr/bin/env python3
"""run.py PROGRAM... : the benchmarks of this folder with each program, best of three, in ms, and as a multiple of the last program.

    python3 tools/bench/run.py out/d8 "node --jitless"

The last line is the geometric mean. None of these programs is in tools/build/training, which `release.py --pgo` tunes the build with.
"""
import glob, math, os, shlex, subprocess, sys
here, programs = os.path.dirname(os.path.abspath(__file__)), sys.argv[1:]
if not programs: sys.exit(__doc__)
sums, files = [0.0] * len(programs), sorted(glob.glob(os.path.join(here, '*.js')))
for f in files:
    ms = [min(float(subprocess.run(shlex.split(p) + [f], stdout=subprocess.PIPE, text=True, check=True).stdout.split()[1]) for _ in range(3)) for p in programs]
    for i, t in enumerate(ms): sums[i] += math.log(t / ms[-1])
    print(f'{os.path.basename(f)[:-3]:12}' + ''.join(f'{t:9.1f} ({t / ms[-1]:.2f})' for t in ms))
print(f'{"geomean":12}' + ''.join(f'{"":9} ({math.exp(s / len(files)):.2f})' for s in sums))
