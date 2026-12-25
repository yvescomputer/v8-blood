#!/usr/bin/env python3
"""npm libraries at real work (programs.js), in d8 and in node: the time of the first round and of the later half, and whether the results agree.

run.py [--shell D8] [--check] [NAME...]

--check compares only the results, in all modes of the compiler and the collector, many at a time. The libraries are installed in out/libraries once.
"""
import argparse, concurrent.futures, math, os, shutil, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); DIR = os.path.join(HERE, '../../out/libraries')
ROUNDS = {'typescript': 12, 'acorn': 25, 'esprima': 25, 'prettier': 25, 'lodash': 40, 'marked': 60, 'immutable': 60, 'ramda': 300, 'handlebars': 200, 'yaml': 80,
          'underscore': 200, 'bignumber': 200}
SOON = ['--invocation-count-for-feedback-allocation=1', '--invocation-count-for-maglev=2']
MODES = {'usual': [], 'soon': SOON, 'interpreter': ['--jitless'], 'collections': SOON + ['--gc-interval=997'], 'verified': SOON + ['--gc-interval=20011', '--verify-heap'],
         'small': SOON + ['--max-semi-space-size=1']}

def run(cmd, name, rounds, seconds=900):
    """(times, result)"""
    try: r = subprocess.run([*cmd, os.path.abspath(DIR), name, str(rounds)], capture_output=True, text=True, timeout=seconds)
    except subprocess.TimeoutExpired: return [], 'timeout'
    lines = (r.stdout + r.stderr).splitlines()
    return [float(l.split(': ')[1]) for l in lines if l[:1].isdigit() and ': ' in l], '\n'.join(l for l in lines if not l[:1].isdigit())[:300] + (f' exit {r.returncode}' if r.returncode else '')
def measure(cmd, name):
    best = None
    for _ in range(3):
        t, result = run(cmd, name, ROUNDS[name]); late = t[len(t) // 2:]
        if not late: return 0, 0, result
        warm = sum(late) / len(late)
        if best is None or warm < best[1]: best = t[0], warm, result
    return best

def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--shell', default='out/d8'); p.add_argument('--check', action='store_true'); p.add_argument('-j', type=int, default=12); p.add_argument('names', nargs='*')
    a = p.parse_args(); names = a.names or list(ROUNDS); shell = os.path.abspath(a.shell); program = os.path.join(HERE, 'programs.js')
    if not os.path.isdir(os.path.join(DIR, 'node_modules')):
        os.makedirs(DIR, exist_ok=True); shutil.copy(os.path.join(HERE, 'package.json'), DIR)
        subprocess.run(['npm', 'install', '--ignore-scripts', '--no-audit', '--no-fund'], cwd=DIR, check=True)
    node = ['node', program]; d8 = lambda flags: [shell, *flags, program, '--']
    if a.check:
        def one(job):
            name, mode = job; n = 3 if name != 'typescript' else 1
            return name, mode, run(d8(MODES[mode]), name, n)[1], want[name]
        with concurrent.futures.ThreadPoolExecutor(a.j) as pool:
            want = dict(zip(names, pool.map(lambda n: run(node, n, 3 if n != 'typescript' else 1)[1], names)))
            wrong = [r for r in pool.map(one, [(n, m) for m in MODES for n in names]) if r[2] != r[3]]
        for r in wrong: print(f'{r[0]} [{r[1]}]\n  d8   {r[2]}\n  node {r[3]}')
        print(f'{len(names)} libraries in {len(MODES)} modes, {len(wrong)} wrong'); return
    first, warm = [], []
    print(f'{"ms":12} {"first d8":>9} {"node":>7}        {"warm d8":>9} {"node":>7}')
    for name in names:
        x, y = measure(d8([]), name), measure(node, name); first.append(x[0] / y[0]); warm.append(x[1] / y[1])
        print(f'{name:12} {x[0]:9.1f} {y[0]:7.1f} {first[-1]:5.2f}x {x[1]:9.2f} {y[1]:7.2f} {warm[-1]:5.2f}x{"" if x[2] == y[2] else "  DIFFERENT " + x[2]}', flush=True)
    mean = lambda v: math.exp(sum(map(math.log, v)) / len(v))
    print(f'geometric mean of d8 / node: first {mean(first):.2f}x, warm {mean(warm):.2f}x')
main()
