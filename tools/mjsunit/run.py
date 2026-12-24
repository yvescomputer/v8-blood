#!/usr/bin/env python3
"""Runs V8's mjsunit tests with our d8, by the rules of test/mjsunit/testcfg.py and mjsunit.status.

    tools/mjsunit/run.py [-j JOBS] [-t SECONDS] [-v] [--shell D8] [--flags "V8 FLAGS"] [--results FILE] [PATTERN...]

A PATTERN is a test's name below test/mjsunit without its extension, and may have * and ?. Without one it runs all.
What this engine cannot run is left out and counted by reason, never as passed.
Prints what failed, grouped by the first line that says why, and the totals. Test files stay in the V8 checkout: $V8, or
~/Projects/v8-blood-refs/v8. The shell: python3 tools/build/release.py -o out/d8.
"""
import argparse, collections, concurrent.futures, fnmatch, json, os, re, resource, shlex, subprocess, sys

sys.dont_write_bytecode = True
V8 = os.environ.get('V8') or os.path.expanduser('~/Projects/v8-blood-refs/v8')
sys.path.insert(0, os.path.join(V8, 'tools'))
from testrunner.local import statusfile

ROOT = os.path.join(V8, 'test', 'mjsunit')
# What the engine does not have, by folder. bugs/ is expected to fail.
SKIPPED_FOLDERS = {'wasm/': 'WebAssembly', 'wasm-': 'WebAssembly', 'asm/': 'WebAssembly (asm.js becomes that)', 'bugs/': 'bugs/, which V8 expects to fail',
                   'sandbox/': 'the V8 sandbox', 'tools/': "tests of V8's tools", 'fuzzing/': 'the fuzzing build'}


# Tests of the optimizing compilers run like all others, with natives such as %OptimizeFunctionOnNextCall that do nothing. Some also ask
# which tier a function or a regular expression has reached; if an assertion of such a test fails, it is counted apart, as `tiers`.
ASKS_FOR_TIER = re.compile(r'\b(isOptimized|isUnoptimized|isMaglevved|isTurboFanned|isBaseline|isInterpreted|topFrameIs\w+|assertOptimized)\b'
                           r'|%(GetOptimizationStatus|ActiveTierIs\w+|CurrentFrameIsTurbofan|IsTurboFanFunction|Regexp\w+|RegExp\w+Code)\b')


class Variables(dict):
    """The build's variables in conditions of the status file; those that are not here are false."""
    def __missing__(self, key):
        return False


def rules(**more):
    v = Variables(arch='x64', system='linux', mode='release', byteorder='little', promise_hooks=True, temporal=True, **more)
    text = open(os.path.join(ROOT, 'mjsunit.status')).read()
    exact, prefix = statusfile.ReadStatusFile(text, v)
    return exact[''], prefix['']


def outcomes(name, exact, prefix):
    r = set(exact.get(name, ()))
    for p, o in prefix.items():
        if name.startswith(p):
            r |= set(o)
    return r


def left_out(name, path, kinds):
    """Why the test does not apply to this engine, or None. V8's status file says what needs what: `kinds` has its rules for builds with more."""
    for folder, why in SKIPPED_FOLDERS.items():
        if name.startswith(folder):
            return why
    for why, rule in kinds:
        if 'SKIP' in outcomes(name, *rule):
            return why
    # Only the optimizing compilers make fast API calls.
    if 'FastCAPI' in open(path, encoding='utf-8', errors='replace').read():
        return 'optimizing tiers (fast API calls)'
    return None


def command(path, args):
    src = open(path, encoding='utf-8', errors='replace').read()
    flags = [f for m in re.finditer(r'//\s+Flags:(.*)', src) for f in shlex.split(m.group(1), posix=False)]
    files = [os.path.normpath(os.path.join(V8, f)) for m in re.finditer(r'//\s+Files:(.*)', src) for f in m.group(1).split()]
    env = dict(p.split('=', 1) for m in re.finditer(r'//\s+Environment Variables:(.*)', src) for p in m.group(1).split())
    harness = [] if re.search(r'^// NO HARNESS$', src, re.M) else [os.path.join(ROOT, 'mjsunit.js')]
    module = ['--module'] if re.search(r'^// MODULE$', src, re.M) else []
    # Files come before flags, like in TestCase._get_cmd_params: some flags work on the files after them.
    return [args.shell] + harness + files + module + [path, '--test'] + args.flags.split() + flags, env


def limit():
    resource.setrlimit(resource.RLIMIT_CORE, (0, 0))


def run(name, path, args):
    cmd, env = command(path, args)
    try:
        p = subprocess.run(cmd, cwd=V8, env={**os.environ, **env}, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=args.timeout, preexec_fn=limit)
    except subprocess.TimeoutExpired:
        return name, 'timeout', '', cmd
    out = p.stdout.decode('utf-8', 'replace')
    if p.returncode == 0:
        # mjsunit.js ends a test early that needs optimized code, because this engine says that it is in lite mode.
        return name, 'skipped-itself' if 'in Lite mode, skipping test.' in out else 'pass', '', cmd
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
    full = dict(has_webassembly=True, i18n=True, has_maglev=True, lower_limits_mode=True, js_shared_memory=True, pointer_compression=True)
    without = lambda key: rules(**{**full, key: False})
    kinds = [('V8 skips it in every build', rules(**full)), ('WebAssembly', without('has_webassembly')), ('Intl', without('i18n')),
             ('V8 builds with lower limits', without('lower_limits_mode')), ('heaps that isolates share', without('js_shared_memory')),
             ('V8 builds with pointer compression', without('pointer_compression'))]
    exact, prefix = rules()
    todo, skipped = [], collections.Counter()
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
            o = outcomes(name, exact, prefix)
            why = left_out(name, path, kinds)
            if why:
                skipped[why] += 1
                continue
            todo.append((name, path, 'FAIL' in o))
    count = collections.Counter()
    groups = collections.defaultdict(list)
    results = {}
    with concurrent.futures.ThreadPoolExecutor(args.j) as ex:
        may_fail = {n: f for n, _, f in todo}
        path_of = {n: p for n, p, _ in todo}
        for name, status, out, cmd in ex.map(lambda t: run(t[0], t[1], args), todo):
            if status not in ('pass', 'skipped-itself') and may_fail[name]:
                status = 'expected'
            if status == 'fail' and ASKS_FOR_TIER.search(open(path_of[name], encoding='utf-8', errors='replace').read()):
                status = 'tiers'
            count[status] += 1
            results[name] = status
            if status not in ('pass', 'expected', 'skipped-itself'):
                groups['timeout' if status == 'timeout' else 'asks for a tier: ' * (status == 'tiers') + reason(out)].append(name)
                if args.v:
                    print('----', name, status, ' '.join(cmd), sep='\n')
                    print(out[-3000:])
    for r, names in sorted(groups.items(), key=lambda x: (-len(x[1]), x[0])):
        print(f'{len(names):5} {r}\n        ' + ' '.join(names[:6]) + (' ...' if len(names) > 6 else ''))
    print(' '.join(f'{k}={v}' for k, v in sorted(count.items())), f'total={sum(count.values())}')
    print(f'{sum(skipped.values())} left out: ' + ', '.join(f'{n} {why}' for why, n in skipped.most_common()))
    if args.results:
        json.dump(results, open(args.results, 'w'), indent=0, sort_keys=True)


if __name__ == "__main__":
    main()
