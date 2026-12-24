#!/usr/bin/env python3
"""Runs test262 with src/test262/runner.blood.

    tools/test262/run.py [-j JOBS] [-t SECONDS] [-v] [--runner PROGRAM] [--flags "V8 FLAGS"] PATH...

A PATH is a file or a folder below test262/test. Prints the tests that fail and the totals; -v prints how each one failed.
The program: python3 tools/build/release.py -o PROGRAM v8.test262.main. test262 is $TEST262, or ~/Projects/v8-blood-refs/test262.
"""
import argparse, concurrent.futures, fnmatch, os, re, resource, subprocess, sys, tempfile

ROOT = os.environ.get('TEST262') or os.path.expanduser('~/Projects/v8-blood-refs/test262')
# What the engine does not have: other specifications, and what V8 itself leaves behind flags.
SKIP = {'Intl', 'tail-call-optimization', 'IsHTMLDDA'}

# FEATURE_FLAGS of V8's test/test262/testcfg.py, as far as the engine has the features
FEATURE_FLAGS = {
    'array-find-from-last': '--harmony-array-find-last',
    'iterator-sequencing': '--js-iterator-sequencing',
    'regexp-modifiers': '--js-regexp-modifiers',
    'decorators': '--js-decorators',
    'nonextensible-applies-to-private': '--js-nonextensible-applies-to-private',
    'immutable-arraybuffer': '--js-immutable-arraybuffer',
    'Iterator.prototype.join': '--js-iterator-join',
    'joint-iteration': '--js-joint-iteration',
    'iterator-includes': '--js-iterator-includes',
    'iterator-chunking': '--js-iterator-chunking',
    'await-dictionary': '--js-await-dictionary',
    'import-defer': '--js-defer-import-eval',
    'import-text': '--js-import-text',
    'import-bytes': '--js-import-bytes',
    'ShadowRealm': '--harmony-shadow-realm',
    'source-phase-imports': '--js-source-phase-imports',
}


def known_failures(path):
    """The rules of V8's test262.status that say FAIL or SKIP, without looking at their conditions."""
    text = open(path).read()
    return [m[1] for m in re.finditer(r"^\s*'([^']+)'\s*:\s*\[[^\n\]]*(?:FAIL|SKIP)", text, re.M) if m[1] not in ('*', 'built-ins/*', 'language/*')]


def meta(text):
    m = re.search(r'/\*---(.*?)---\*/', text, re.S)
    body = m.group(1) if m else ''
    def items(name):
        m = re.search(r'^\s*' + name + r':\s*\[(.*?)\]', body, re.S | re.M)
        if m:
            return [x.strip() for x in m.group(1).split(',') if x.strip()]
        m = re.search(r'^\s*' + name + r':\s*\n((?:\s*-\s*.*\n?)+)', body, re.M)
        return [x.strip()[1:].strip() for x in m.group(1).strip().split('\n')] if m else []
    negative = re.search(r'negative:\s*\n(?:\s+.*\n)*?\s+type:\s*(\w+)', body)
    phase = re.search(r'negative:\s*\n(?:\s+.*\n)*?\s+phase:\s*(\w+)', body)
    return items('flags'), items('features'), items('includes'), negative and negative.group(1), phase and phase.group(1)


def tests(paths):
    for p in paths:
        p = os.path.join(ROOT, 'test', p)
        files = [p] if os.path.isfile(p) else sorted(os.path.join(d, f) for d, _, fs in os.walk(p) for f in fs)
        for f in files:
            if not f.endswith('.js') or '_FIXTURE' in f:
                continue
            flags, features, includes, negative, phase = meta(open(f, encoding='utf-8', errors='replace').read())
            name = os.path.relpath(f, os.path.join(ROOT, 'test'))
            if SKIP & set(features):
                yield name, None, None, None, None, None, None
                continue
            harness = [] if 'raw' in flags else ['assert.js', 'sta.js'] + (['doneprintHandle.js'] if 'async' in flags else []) + includes
            scripts = [os.path.join(ROOT, 'harness', h) for h in harness] + [f]
            modes = ['module'] if 'module' in flags else ['raw'] if 'raw' in flags else ['strict'] if 'onlyStrict' in flags else ['sloppy'] if 'noStrict' in flags else ['sloppy', 'strict']
            for mode in modes:
                yield name, mode, scripts, negative, phase, 'async' in flags, ' '.join([FEATURE_FLAGS[x] for x in features if x in FEATURE_FLAGS] + (['--no-can-block'] if 'CanBlockIsFalse' in flags else []))


def judge(t, result):
    name, mode, scripts, negative, phase, is_async, _ = t
    kind, _, text = result.partition('\t')
    if negative:
        want = 'early' if phase in ('parse', 'early') else 'resolution' if phase == 'resolution' else 'throw'
        return kind == want and text.startswith(negative)
    if kind != 'ok':
        return False
    return not is_async or text == 'Test262:AsyncTestComplete'


def run_part(program, flags, part, seconds):
    """The results of a list of tests. The program ends when a test ends it; it is started again for the rest."""
    results = []
    while len(results) < len(part):
        rest = part[len(results):]
        with tempfile.NamedTemporaryFile('w', suffix='.manifest') as m:
            for i, t in enumerate(rest):
                m.write('\t'.join([str(i), t[1], t[6]] + t[2]) + '\n')
            m.flush()
            process = subprocess.Popen([program, m.name] + flags, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, errors='replace')
            try:
                out, err = process.communicate(timeout=seconds * len(rest))
                late = False
            except subprocess.TimeoutExpired:
                process.kill()
                out, err = process.communicate()
                late = True
        lines = out.split('\n')
        done = [l.partition('\t')[2] for l in lines[:-1]]
        results += done
        if len(done) < len(rest):
            why = [l for l in err.split('\n') if l.strip()]
            results.append('timeout\t' if late else 'crash\t' + ' | '.join(why[:1] + why[3:9])[:400])
    return results


def main():
    a = argparse.ArgumentParser()
    a.add_argument('paths', nargs='+')
    a.add_argument('-j', type=int, default=6)
    a.add_argument('-t', type=float, default=10)
    a.add_argument('-v', action='store_true')
    a.add_argument('--runner', default='/tmp/v8-test262')
    a.add_argument('--flags', default='')
    a.add_argument('--status', help="V8's test262.status: failures that V8 has too are counted, not printed")
    o = a.parse_args()
    # The heap's address space makes core files slow.
    resource.setrlimit(resource.RLIMIT_CORE, (0, 0))
    all_tests = list(tests(o.paths))
    todo = [t for t in all_tests if t[1]]
    parts = [todo[i:i + 20] for i in range(0, len(todo), 20)]
    failed = {}
    good = 0
    with concurrent.futures.ThreadPoolExecutor(o.j) as pool:
        for part, results in zip(parts, pool.map(lambda p: run_part(o.runner, o.flags.split(), p, o.t), parts)):
            for t, r in zip(part, results):
                if judge(t, r):
                    good += 1
                else:
                    failed.setdefault(t[0], []).append((t[1], r))
    known = known_failures(o.status) if o.status else []
    shared = {n for n in failed if any(fnmatch.fnmatch(n[:-3], k) for k in known)}
    for name, results in failed.items():
        if name in shared:
            continue
        print(name)
        if o.v:
            for mode, r in results:
                print(f'    {mode}: {r[:300]}')
    print(f'{good} of {len(todo)} runs pass, {len(failed)} tests fail, {len(all_tests) - len(todo)} are skipped' + (f', {len(shared)} of the failures are V8\'s too' if o.status else ''))
    return 1 if failed else 0


sys.exit(main())
