#!/usr/bin/env python3
"""Runs V8's message tests with our d8: what a script prints must be what its .out file says, by the rules of
tools/testrunner/outproc/message.py.

    tools/message/run.py [-j JOBS] [-t SECONDS] [-v] [--shell D8] [--flags "V8 FLAGS"] [PATTERN...]

A PATTERN is a test's name below test/message without its extension, and may have * and ?. WebAssembly tests are left out.
"""
import argparse, concurrent.futures, fnmatch, os, re, shlex, subprocess

V8 = os.environ.get('V8') or os.path.expanduser('~/Projects/v8-blood-refs/v8')
ROOT = os.path.join(V8, 'test', 'message')
IGNORED = ('==', '**', 'ANDROID', 'WARNING: linker:', 'V8 is running with')


def pattern(line, name):
    p = re.escape(line.rstrip() % {'basename': name})
    return '^' + p.replace('\\*', '.*').replace('\\{NUMBER\\}', r'-?\d+(?:\.\d*)?').replace('\\{ADDRESS\\}', '(0x)?[0-9A-Fa-f]+') + '$'


def run(path, args):
    src = open(path, encoding='utf-8', errors='replace').read()
    flags = [f for m in re.finditer(r'//\s+Flags:(.*)', src) for f in shlex.split(m.group(1))]
    cmd = [args.shell, '--test'] + args.flags.split() + flags + [path]
    try:
        p = subprocess.run(cmd, cwd=V8, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=args.timeout)
    except subprocess.TimeoutExpired:
        return 'timeout'
    actual = [l for l in p.stdout.decode('utf-8', 'replace').splitlines() if l.strip() and not l.startswith(IGNORED)]
    expected = [l for l in open(os.path.splitext(path)[0] + '.out', encoding='utf-8') if l.strip() and not l.startswith('#')]
    if (p.returncode != 0) != ('/fail/' in path):
        return f'exit code {p.returncode}\n' + '\n'.join(actual[:12])
    for i in range(max(len(expected), len(actual))):
        e, a = expected[i].rstrip() if i < len(expected) else '(end)', actual[i] if i < len(actual) else '(end)'
        if e == '(end)' or a == '(end)' or not re.match(pattern(e, os.path.basename(path)), a):
            return f'line {i + 1}\n  is       {a}\n  expected {e}'
    return ''


def main():
    p = argparse.ArgumentParser()
    p.add_argument('patterns', nargs='*')
    p.add_argument('-j', type=int, default=6)
    p.add_argument('-t', '--timeout', type=float, default=30)
    p.add_argument('-v', action='store_true')
    p.add_argument('--shell', default='out/d8')
    p.add_argument('--flags', default='')
    args = p.parse_args()
    args.shell = os.path.abspath(args.shell)
    todo = []
    for d, _, files in os.walk(ROOT):
        for f in sorted(files):
            name = os.path.relpath(os.path.join(d, os.path.splitext(f)[0]), ROOT)
            # modules-skip* are there to be imported; see message.status.
            if f.endswith(('.js', '.mjs')) and 'wasm' not in name and not name.startswith('fail/modules-skip') and os.path.exists(os.path.join(ROOT, name + '.out')):
                if not args.patterns or any(fnmatch.fnmatchcase(name, x) for x in args.patterns):
                    todo.append((name, os.path.join(d, f)))
    failed = 0
    with concurrent.futures.ThreadPoolExecutor(args.j) as ex:
        for (name, _), why in zip(sorted(todo), ex.map(lambda t: run(t[1], args), sorted(todo))):
            if why:
                failed += 1
                print(name, why if args.v else why.split('\n')[0], sep=': ')
    print(f'pass={len(todo) - failed} fail={failed} total={len(todo)}')


main()
