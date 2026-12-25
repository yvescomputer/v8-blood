#!/usr/bin/env python3
"""Runs random programs (gen.js) in d8 and in node and compares what they print, piece by piece.

fuzz.py [--shell D8] FIRST LAST [--pieces 60] [-j JOBS] [-t SECONDS] [-- FLAGS OF D8]

Known differences that are none of d8's: what a program prints of globalThis, which in node also refers to itself, and matches of node inside surrogate pairs.
"""
import argparse, concurrent.futures, os, re, subprocess, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
SAME = [(r"Cannot set properties of (\w+) \(setting '\[object \w+\]'\)", r'Cannot set properties of \1'), (r'null is not iterable', 'undefined is not iterable')]

def run(cmd, seconds):
    try: r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=seconds, env={**os.environ, 'TZ': 'America/Los_Angeles'})
    except subprocess.TimeoutExpired: return None
    out = r.stdout.decode('utf8', 'replace')
    if r.returncode not in (0, 1): out += f'\n!!{r.returncode} ' + r.stderr.decode('utf8', 'replace')[:500]
    for a, b in SAME: out = re.sub(a, b, out)
    return out
def pieces(out):
    m = re.split(r'^#(\d+)\n', out, flags=re.M)
    return dict(zip(m[1::2], m[2::2]))
def one(a, seed, folder):
    name = os.path.join(folder, f'{seed}.js')
    with open(name, 'wb') as f: f.write(subprocess.run(['node', os.path.join(HERE, 'gen.js'), str(seed), str(a.pieces)], stdout=subprocess.PIPE).stdout)
    prelude = os.path.join(HERE, 'prelude.js')
    node = run(['node', '--stack-size=900', os.path.join(HERE, 'node_run.cjs'), prelude, name], a.timeout)
    mine = run([a.shell, *a.flags, prelude, name], a.timeout)
    if node and mine and '!!134' in node and '!!101' in mine and 'out of memory' in node: return seed, 'both ran out of memory', []
    if node is None: return seed, 'node ran out of time' if mine is None or '!!' not in mine else 'CRASH ' + mine[-300:], []
    if mine is None: return seed, 'd8 ran out of time', []
    if node == mine: return seed, 'same', []
    N, D, found = pieces(node), pieces(mine), []
    for k in N:
        if N[k] == D.get(k): continue
        x, y = N[k].split('\n'), D.get(k, '<missing>').split('\n')
        i = next((i for i in range(max(len(x), len(y))) if x[i:i + 1] != y[i:i + 1]), 0)
        x, y = (x[i:i + 1] or ['<none>'])[0], (y[i:i + 1] or ['<none>'])[0]
        if 'Cannot define property #p, object' not in y: found.append((k, x[:260], y[:260]))
    if not found: found = [] if '!!' not in mine else [('end', node[-200:], mine[-300:])]
    return seed, 'DIFFERENT' if found else 'same', found

def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--shell', default='out/d8'); p.add_argument('first', type=int); p.add_argument('last', type=int)
    p.add_argument('--pieces', type=int, default=60); p.add_argument('-j', type=int, default=16); p.add_argument('-t', '--timeout', type=float, default=60)
    p.add_argument('flags', nargs='*')
    a = p.parse_args(); a.shell = os.path.abspath(a.shell); count = {}
    with tempfile.TemporaryDirectory() as folder, concurrent.futures.ThreadPoolExecutor(a.j) as pool:
        for seed, how, found in pool.map(lambda s: one(a, s, folder), range(a.first, a.last + 1)):
            count[how.split(' ')[0] if how.startswith('CRASH') else how] = count.get(how.split(' ')[0] if how.startswith('CRASH') else how, 0) + 1
            if how not in ('same', 'node ran out of time'): print(f'seed {seed}: {how}')
            for k, x, y in found[:3]: print(f'  #{k}\n    node {x}\n    d8   {y}')
    print(', '.join(f'{n} {how}' for how, n in count.items()))
main()
