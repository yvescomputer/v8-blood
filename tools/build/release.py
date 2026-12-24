#!/usr/bin/env python3
"""Builds a fast program: release.py -o PROGRAM [ENTRY] [--symbols] [--work DIR]

Blood 0.0.22 compiles functions in shards and copies only 40 unmarked small functions of other shards into each one, the
cheapest first. std.ffi.Ptr.read is among the last, so without marks nearly every load from the JS heap is a call (6 times
slower). Marked functions do not take one of the 40 places. This script therefore builds a copy of the sources in which every
small function that has no mark of its own gets one: @inline(always) if it is one line of up to 120 characters,
@inline(never) up to 25 lines, and @cold for the functions that
install builtins or are in files of COLD_FILES. The copy is in DIR (default:
PROGRAM.build), never in the repository. Other functions that take or pass closures stay as they are.
"""
import argparse, os, re, shutil, subprocess, sys

ALWAYS, NEVER, LENGTH = 1, 25, 120
FN = re.compile(r'(pub |priv )?fn ([\w.]+)[<(]')
INSTALLS = re.compile(r'(\w+\.)*(install_|d8_install_)')
LOOP = re.compile(r'\b(for|while|loop)\b')
TAKES_CLOSURE = re.compile(r': (move )?\|')
# Not `a || b` and not `a | b | c`: a closure stands where an expression starts.
PASSES_CLOSURE = re.compile(r'(?:[(,=\[{:]|\bmove|\breturn|=>)\s*\|[^|\n]*\|')

def is_marked(lines, i):
    """Whether an attribute stands before line i, possibly with blank lines and comments between."""
    i -= 1
    while i >= 0 and (not lines[i].strip() or lines[i].startswith('//')): i -= 1
    return i >= 0 and lines[i].startswith('@')

# What runs once, or rarely: the compiler puts cold functions in shards of their own.
COLD_FILES = re.compile(r'src/(d8|init|temporal|flags|codegen|diagnostics|extensions|test262)/|temporal|/(synthetic_|source_text_|js_)?module|verifier|runtime_test|printer|shadow_realm|console|disposable|error|callsite|call_site|weak_refs|finalization')

def mark_of(lines, i, cold_file):
    line = lines[i]
    m = FN.match(line)
    if not m or m.group(2) == 'main' or is_marked(lines, i): return None
    # They run once and are full of closures, each of which would take a place in the shard of whatever hot function is there too.
    if INSTALLS.match(m.group(2)) and line.rstrip().endswith('{'): return '@cold'
    if cold_file and line.rstrip().endswith('{'): return '@cold'
    if TAKES_CLOSURE.search(line): return None
    if line.rstrip().endswith('}'):
        size, body = 1 if len(line) <= LENGTH else ALWAYS + 1, line
    elif line.rstrip().endswith('{'):
        end = i + 1
        while end < len(lines) and lines[end] != '}': end += 1
        size, body = end - i - 1, '\n'.join(lines[i:end])
    else: return None
    if PASSES_CLOSURE.search(body): return None
    if size <= ALWAYS and not LOOP.search(body) and 'fatal(' not in body: return '@inline(always)'
    return '@inline(never)' if size <= NEVER else None

def annotate(text, cold_file):
    lines = text.split('\n')
    out = []
    for i, line in enumerate(lines):
        mark = mark_of(lines, i, cold_file)
        if mark: out.append(mark)
        out.append(line)
    return '\n'.join(out)

def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('entry', nargs='?')
    p.add_argument('-o', '--output', required=True)
    p.add_argument('--symbols', action='store_true')
    p.add_argument('--work')
    a = p.parse_args()
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    output = os.path.abspath(a.output)
    work = os.path.abspath(a.work or output + '.build')
    os.makedirs(work, exist_ok=True)
    shutil.copy(os.path.join(root, 'package.blood'), work)
    wanted = set()
    for folder, _, names in os.walk(os.path.join(root, 'src')):
        for name in names:
            if not name.endswith('.blood') or re.search(r'_tests?\.blood$', name): continue
            path = os.path.join(folder, name)
            to = os.path.join(work, os.path.relpath(path, root))
            wanted.add(to)
            text = annotate(open(path).read(), bool(COLD_FILES.search(os.path.relpath(path, root))))
            # Files that stay the same keep their time, for incremental builds.
            if os.path.exists(to) and open(to).read() == text: continue
            os.makedirs(os.path.dirname(to), exist_ok=True)
            open(to, 'w').write(text)
    for folder, _, names in os.walk(os.path.join(work, 'src')):
        for name in names:
            if os.path.join(folder, name) not in wanted: os.remove(os.path.join(folder, name))
    command = ['blood', 'build'] + ([a.entry] if a.entry else []) + ['--release', '-o', output] + (['--symbols'] if a.symbols else [])
    return subprocess.run(command, cwd=work).returncode

if __name__ == '__main__': sys.exit(main())
