#!/usr/bin/env python3
"""The programs of this folder in d8 and in node, as run.py runs them and when they have been running for a while. Milliseconds a round.

warm.py [--shell D8] [NAME...]      Two at a time, each with four cores; about a minute.
"""
import argparse, concurrent.futures, math, os, queue, subprocess, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
ONCE = "{f();const t=performance.now();for(let i=0;i<n;i++)f();print(name+' '+((performance.now()-t)/n).toFixed(1));}"
WARM = ("{const u=performance.now();while(performance.now()-u<900)f();let b=1e9;const v=performance.now();"
        "while(performance.now()-v<500){const t=performance.now();f();b=Math.min(b,performance.now()-t)}print(name+' '+b.toFixed(4));}")
p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('--shell', default='out/d8'); p.add_argument('names', nargs='*')
a = p.parse_args(); names = a.names or sorted(f[:-3] for f in os.listdir(HERE) if f.endswith('.js'))
cores = queue.Queue(); [cores.put(c) for c in ('0-3', '4-7')]  # node compiles and collects on threads of its own
with tempfile.TemporaryDirectory() as folder:
    def best(cmd, runs, core): return min(float(subprocess.run(['taskset', '-c', core, *cmd], capture_output=True, text=True).stdout.split()[-1]) for _ in range(runs))
    def one(name):
        s = open(os.path.join(HERE, name + '.js')).read(); assert ONCE in s, name
        for kind, text in (('s', s.replace('toFixed(1)', 'toFixed(4)')), ('w', s.replace(ONCE, WARM))): open(f'{folder}/{name}.{kind}.js', 'w').write(text)
        core = cores.get()
        try: return name, [best([sh, f'{folder}/{name}.{kind}.js'], runs, core) for kind, runs in (('s', 7), ('w', 1)) for sh in (os.path.abspath(a.shell), 'node')]
        finally: cores.put(core)
    total = [0, 0]
    with concurrent.futures.ThreadPoolExecutor(2) as pool:
        for name, (x, y, u, v) in pool.map(one, names):
            total[0] += math.log(x / y); total[1] += math.log(u / v)
            print(f'{name:12} {x:8.3f} {y:8.3f} {x / y:5.2f}x   warm {u:8.3f} {v:8.3f} {u / v:5.2f}x', flush=True)
    print('geometric mean of d8 / node: %.3fx, warm %.3fx' % tuple(math.exp(t / len(names)) for t in total))
