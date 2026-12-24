#!/usr/bin/env python3
"""Runs V8's mjsunit tests with our d8, by the rules of test/mjsunit/testcfg.py and mjsunit.status.

    tools/mjsunit/run.py [-j JOBS] [-t SECONDS] [-v] [--shell D8] [--flags "V8 FLAGS"] [--results FILE] [PATTERN...]

A PATTERN is a test's name below test/mjsunit without its extension, and may have * and ?. Without one it runs all but SKIPPED_FOLDERS.
Prints what failed, grouped by the first line that says why, and the totals. Test files stay in the V8 checkout: $V8, or
~/Projects/v8-blood-refs/v8. The shell: blood build -o D8.
"""
import argparse, collections, concurrent.futures, fnmatch, json, os, re, resource, shlex, subprocess, sys

sys.dont_write_bytecode = True
V8 = os.environ.get('V8') or os.path.expanduser('~/Projects/v8-blood-refs/v8')
sys.path.insert(0, os.path.join(V8, 'tools'))
from testrunner.local import statusfile

ROOT = os.path.join(V8, 'test', 'mjsunit')
# WebAssembly, the optimizing compilers' own natives, and the sandbox do not exist here; bugs/ is expected to fail.
SKIPPED_FOLDERS = ('wasm/', 'asm/', 'bugs/', 'sandbox/', 'tools/', 'wasm-', 'fuzzing/')


class Variables(dict):
    """The build's variables in conditions of the status file; those that are not here are false."""
    def __missing__(self, key):
        return False


def rules():
    v = Variables(arch='x64', system='linux', mode='release', byteorder='little', simulator_run=False, lite_mode=False, jitless=False,
                  has_maglev=False, has_turbofan=False, has_webassembly=False, i18n=False, variant='default')
    text = open(os.path.join(ROOT, 'mjsunit.status')).read()
    exact, prefix = statusfile.ReadStatusFile(text, v)
    return exact[''], prefix['']


def outcomes(name, exact, prefix):
    r = set(exact.get(name, ()))
    for p, o in prefix.items():
        if name.startswith(p):
            r |= set(o)
    return r


def command(path, args):
    src = open(path, encoding='utf-8', errors='replace').read()
    flags = [f for m in re.finditer(r'//\s+Flags:(.*)', src) for f in shlex.split(m.group(1), posix=False)]
    files = [os.path.normpath(os.path.join(V8, f)) for m in re.finditer(r'//\s+Files:(.*)', src) for f in m.group(1).split()]
    env = dict(p.split('=', 1) for m in re.finditer(r'//\s+Environment Variables:(.*)', src) for p in m.group(1).split())
    harness = [] if re.search(r'^// NO HARNESS$', src, re.M) else [os.path.join(ROOT, 'mjsunit.js')]
    module = ['--module'] if re.search(r'^// MODULE$', src, re.M) else []
    return [args.shell, '--test'] + args.flags.split() + flags + harness + files + module + [path], env


def limit():
    resource.setrlimit(resource.RLIMIT_AS, (12 << 30, 12 << 30))
    resource.setrlimit(resource.RLIMIT_CORE, (0, 0))


def run(name, path, args):
    cmd, env = command(path, args)
    try:
        p = subprocess.run(cmd, cwd=V8, env={**os.environ, **env}, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=args.timeout, preexec_fn=limit)
    except subprocess.TimeoutExpired:
        return name, 'timeout', '', cmd
    out = p.stdout.decode('utf-8', 'replace')
    if p.returncode == 0:
        return name, 'pass', '', cmd
    return name, 'crash' if p.returncode < 0 or 'blood trap' in out or 'blood crash' in out else 'fail', out, cmd


def reason(out):
    lines = [l for l in out.split('\n') if l.strip()]
    for l in lines:
        m = re.search(r'(unimplemented: .*|Check failed: .*|blood crash: \S+|blood trap: .*|runtime function .*)', l)
        if m:
            return m.group(1)[:150]
    for l in lines:
        m = re.match(r'(.*?):(\d+): (.*)', l)
        if m:
            return m.group(3)[:150]
    return lines[0][:150] if lines else '(no output)'


def main():
    p = argparse.ArgumentParser()
    p.add_argument('patterns', nargs='*')
    p.add_argument('-j', type=int, default=6)
    p.add_argument('-t', '--timeout', type=float, default=30)
    p.add_argument('-v', action='store_true')
    p.add_argument('--shell', default='out/d8')
    p.add_argument('--flags', default='')
    p.add_argument('--results')
    args = p.parse_args()
    args.shell = os.path.abspath(args.shell)
    exact, prefix = rules()
    todo, skipped = [], 0
    for d, dirs, files in os.walk(ROOT):
        dirs.sort()
        for f in sorted(files):
            stem, ext = os.path.splitext(f)
            path = os.path.join(d, f)
            name = os.path.relpath(os.path.join(d, stem), ROOT)
            if ext not in ('.js', '.mjs') or name == 'mjsunit' or name == 'mjsunit_numfuzz':
                continue
            if args.patterns:
                if not any(fnmatch.fnmatchcase(name, x) for x in args.patterns):
                    continue
            elif name.startswith(SKIPPED_FOLDERS):
                continue
            o = outcomes(name, exact, prefix)
            if 'SKIP' in o:
                skipped += 1
                continue
            todo.append((name, path, 'FAIL' in o))
    count = collections.Counter()
    groups = collections.defaultdict(list)
    results = {}
    with concurrent.futures.ThreadPoolExecutor(args.j) as ex:
        may_fail = {n: f for n, _, f in todo}
        for name, status, out, cmd in ex.map(lambda t: run(t[0], t[1], args), todo):
            if status != 'pass' and may_fail[name]:
                status = 'expected'
            count[status] += 1
            results[name] = status
            if status not in ('pass', 'expected'):
                groups['timeout' if status == 'timeout' else reason(out)].append(name)
                if args.v:
                    print('----', name, status, ' '.join(cmd), sep='\n')
                    print(out[-3000:])
    for r, names in sorted(groups.items(), key=lambda x: (-len(x[1]), x[0])):
        print(f'{len(names):5} {r}\n        ' + ' '.join(names[:6]) + (' ...' if len(names) > 6 else ''))
    print(' '.join(f'{k}={v}' for k, v in sorted(count.items())), f'skipped={skipped}', f'total={sum(count.values())}')
    if args.results:
        json.dump(results, open(args.results, 'w'), indent=0, sort_keys=True)


main()
