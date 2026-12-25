#!/usr/bin/env python3
"""Runs samples/*.js with the compiler in different states and compares what they print with samples/*.txt. Node printed those, except
escaping_objects and traces, which see how Node calls a script; the interpreter printed them.

run.py [--shell D8] [-j JOBS] [NAME...]

The modes: nearly everything compiled at once; the usual thresholds; compiled at once with a verified heap and many collections; the same with objects
that survive two collections before they are old; the interpreter alone.
"""
import argparse, concurrent.futures, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
SOON = ['--invocation-count-for-feedback-allocation=1', '--invocation-count-for-maglev=2']
MODES = {'soon': SOON, 'usual': [], 'verified': SOON + ['--gc-interval=997', '--verify-heap'], 'collections': SOON + ['--gc-interval=97'], 'ages': SOON + ['--gc-interval=499', '--verify-heap', '--handle-weak-ref-weakly-in-minor-gc'],
         'interpreter': ['--jitless']}

def run(shell, name, mode):
    try:
        p = subprocess.run([shell, *MODES[mode], os.path.join(HERE, 'samples', name + '.js')], stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                           timeout=600, env={**os.environ, 'TZ': 'Europe/Zurich'})
        out = p.stdout.decode(errors='replace')
    except subprocess.TimeoutExpired: out = 'timeout\n'
    # Stack traces name the file as it was given.
    out = re.sub(r'(?:/[\w.-]+)+/' + name + r'\.js', name + '.js', out)
    with open(os.path.join(HERE, 'samples', name + '.txt')) as f: want = f.read()
    if out == want: return None
    a, b = out.splitlines(), want.splitlines()
    at = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))
    line = lambda l: l[at][:200] if at < len(l) else '(end)'
    return f'{name} [{mode}] line {at + 1}\n    got  {line(a)}\n    want {line(b)}'

def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--shell', default=os.path.join(HERE, '../../out/d8'))
    p.add_argument('-j', type=int, default=os.cpu_count() // 2)
    p.add_argument('names', nargs='*')
    a = p.parse_args()
    names = a.names or sorted(f[:-3] for f in os.listdir(os.path.join(HERE, 'samples')) if f.endswith('.js'))
    with concurrent.futures.ThreadPoolExecutor(a.j) as ex:
        wrong = [r for r in ex.map(lambda t: run(a.shell, *t), [(n, m) for m in MODES for n in names]) if r]
    for w in wrong: print(w)
    print(f'{len(names)} samples in {len(MODES)} modes, {len(wrong)} wrong')
    sys.exit(1 if wrong else 0)
main()
