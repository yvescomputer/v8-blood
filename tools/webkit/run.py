#!/usr/bin/env python3
"""Runs V8's test/webkit: what d8 prints has to be the text next to each test, without empty lines and warnings, as in V8's testcfg.py.

run.py --v8 CHECKOUT [--shell D8] [--flags FLAGS] [-j JOBS] [NAME...]
"""
import argparse, concurrent.futures, glob, os, re, shlex, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))

def run(a, path):
    src = open(path, encoding='utf-8', errors='replace').read()
    root = os.path.join(a.v8, 'test/webkit')
    files = [os.path.join(a.v8, f) for l in re.findall(r'//\s+Files:(.*)', src) for f in l.split()]
    flags = [f for l in re.findall(r'//\s+Flags:(.*)', src) for f in shlex.split(l)]
    cmd = [a.shell, *flags, *shlex.split(a.flags), *files, root + '/resources/standalone-pre.js', path, root + '/resources/standalone-post.js']
    try: p = subprocess.run(cmd, cwd=a.v8, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=a.timeout)
    except subprocess.TimeoutExpired: return path, 'timeout', ''
    lines = lambda t: [l.rstrip() for l in t.decode('utf-8', 'replace').splitlines() if l.strip() and not l.startswith(('==', '**', 'ANDROID', '###'))]
    want = path[:-3] + '-expected.txt'
    got = lines(p.stdout)
    if p.returncode < 0: return path, 'crash', '\n'.join(got[:3])
    if not os.path.exists(want): return path, 'pass' if p.returncode == 0 else 'fail', '\n'.join(got[:3])
    exp = [l for l in lines(open(want, 'rb').read()) if not l.startswith('#')]
    if got == exp: return path, 'pass', ''
    k = next((i for i, (x, y) in enumerate(zip(got, exp)) if x != y), min(len(got), len(exp)))
    return path, 'fail', f'got  {got[k:k+1]}\n    want {exp[k:k+1]}'

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('--v8', required=True)
p.add_argument('--shell', default=os.path.join(HERE, '../../out/d8'))
p.add_argument('--flags', default='')
p.add_argument('--timeout', type=int, default=60)
p.add_argument('-j', type=int, default=os.cpu_count() // 2)
p.add_argument('names', nargs='*')
a = p.parse_args()
a.shell = os.path.abspath(a.shell)
a.v8 = os.path.abspath(a.v8)
root = a.v8 + '/test/webkit/'
tests = [root + n + '.js' for n in a.names] or sorted(f for f in glob.glob(root + '**/*.js', recursive=True) if '/resources/' not in f)
count = {}
with concurrent.futures.ThreadPoolExecutor(a.j) as ex:
    for path, r, why in ex.map(lambda t: run(a, t), tests):
        count[r] = count.get(r, 0) + 1
        if r != 'pass': print(f'{r} {path[len(root):-3]}\n    {why}')
print(' '.join(f'{k}={v}' for k, v in sorted(count.items())), f'total={len(tests)}')
sys.exit(1 if set(count) - {'pass'} else 0)
