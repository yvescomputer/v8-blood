#!/usr/bin/env python3
"""Writes src/flags/flag_list.blood and src/flags/flag_implications.blood from V8's src/flags/flag-definitions.h.

Usage: tools/flags/gen_flags.py <v8 checkout> <this repo>
The C preprocessor (g++ -E) expands the definitions for the configuration that this port has: x64 Linux, release, all four compilers,
WebAssembly, Intl, 8-byte tagged values, no sandbox, with the heap verifier and the disassembler.
"""
import re, subprocess, sys

V8, OUT = sys.argv[1], sys.argv[2]
DEFINES = '''DEBUG_BOOL=false V8_TARGET_ARCH_X64=1 V8_HOST_ARCH_X64=1 V8_TARGET_ARCH_64_BIT=1 V8_OS_LINUX=1 V8_OS_POSIX=1 V8_ENABLE_SPARKPLUG=1
V8_ENABLE_MAGLEV=1 V8_ENABLE_TURBOFAN=1 V8_ENABLE_WEBASSEMBLY=1 V8_INTL_SUPPORT=1 ENABLE_DISASSEMBLER=1 VERIFY_HEAP=1 V8_ALLOCATION_FOLDING=1 V8_ALLOCATION_SITE_TRACKING=1
V8_ENABLE_LAZY_SOURCE_POSITIONS=1 TAGGED_SIZE_8_BYTES=1'''.split()
# Constants that the definitions use, from src/common/globals.h and src/wasm/wasm-{constants,limits}.h.
CONSTANTS = {'KB': 1024, 'MB': 1 << 20, 'V8_DEFAULT_STACK_SIZE_KB': 984, 'kDefaultMaxWasmCodeSpaceSizeMb': 1024, 'kMaxCommittedWasmCodeMB': 4095, 'kMaxUInt32': 0xffffffff,
             'V8_DICT_PROPERTY_CONST_TRACKING_BOOL': 0, 'V8_DICT_PROTOTYPES_BOOL': 0, 'V8_EXTERNAL_CODE_SPACE_BOOL&& COMPRESS_POINTERS_IN_SHARED_CAGE_BOOL': 0}
TYPES = ['BOOL', 'MAYBE_BOOL', 'INT', 'UINT', 'UINT64', 'FLOAT', 'SIZE_T', 'STRING']

def constant(name):
    """`name = <number or product>;` in V8's headers"""
    r = subprocess.run(['grep', '-rhoE', '--include=*.h', r'\b%s =\s*[^;]*' % name, V8 + '/src'], capture_output=True, text=True).stdout.split('=', 1)
    return number(r[1].strip().split('\n')[0]) if len(r) > 1 else sys.exit('no value for ' + name)
def number(x):
    x = re.sub(r"(?<=\d)'(?=\d)", '', x.strip()).replace('wasm::', '')
    if x in CONSTANTS: return CONSTANTS[x]
    if x == 'true': return 1
    if x in ('false', '!true'): return 0
    x = x.replace('(size_t)', '')
    x = re.sub(r'\b(\d+)[uUlL]+\b|size_t\{(\d+)\}', lambda m: m[1] or m[2], x)
    x = re.sub(r'\b[kKMV]\w*', lambda m: str(CONSTANTS[m[0]] if m[0] in CONSTANTS else constant(m[0])), x)
    if not re.fullmatch(r'[-0-9.*+/< ()eE]+', x): sys.exit('not a number: ' + x)
    return eval(x)
def expand(mode):
    args = ['g++', '-E', '-P', '-x', 'c++', '-I', V8] + ['-D' + d for d in DEFINES] + ['-DV8_UNLIKELY(x)=x'] + ['-D' + m for m in mode]
    return subprocess.run(args + [V8 + '/src/flags/flag-definitions.h'], capture_output=True, text=True, check=True).stdout

const = lambda n: 'FLAG_' + n.upper()
text = lambda s: '"' + s.replace('\\', '\\\\').replace('"', '\\"').replace('$', '\\$') + '"'
defaults = {n: d for n, d in re.findall(r'FLAGDEFAULT_(\w+)\{(.*?)\};', expand(['FLAG_MODE_DEFINE_DEFAULTS']))}
flags = [(n, t, p == 'nullptr') for t, p, n in re.findall(r'\{Flag::TYPE_(\w+), (&v8_flags\.\w+|nullptr), &FLAGDEFAULT_(\w+), false\}', expand(['FLAG_MODE_META']))]
kinds = {n: t for n, t, _ in flags}
both = re.findall(r'@@(\w+)@(\w*)@', expand(['FLAG_MODE_APPLY(c,n,p,t)=@@n@p@', 'FLAG_MODE_INCLUDE_READONLY', 'FLAG_MODE_INCLUDE_ALIASES']).replace(' ', ''))
aliases = [(a, p) for a, p in both if p]
strings = [None]
def value(name, d):
    t = kinds[name]
    if t == 'STRING':
        if 'nullptr' in d: return 0
        s = d.strip('"')
        if s not in strings: strings.append(s)
        return strings.index(s)
    if t == 'MAYBE_BOOL': return 2 if 'null' in d else number(d)
    v = number(d)
    if t == 'FLOAT':
        import struct
        return struct.unpack('<Q', struct.pack('<d', float(v)))[0]
    return v % (1 << 64)
rows = [(n, t, r, value(n, defaults[n])) for n, t, r in flags]

out = ['''/// V8's flags: numbers, names, types and defaults, for the configuration of tools/flags/gen_flags.py, which writes this file.
/// Port of V8 src/flags/flag-definitions.h and src/flags/feature-flags.h (without the descriptions)
namespace v8
''', f'pub const FLAG_COUNT: u64 = {len(rows)}']
out += [f'pub const {const(n)}: u64 = {i}' for i, (n, *_) in enumerate(rows)]
def table(name, t, items, per):
    out.append(f'pub const {name}: [{t}; {len(items)}] = [')
    out.extend('    ' + ', '.join(items[i:i + per]) + ',' for i in range(0, len(items), per))
    out.append(']')
out.append('\n// FLAG_TYPES')
out += [f'pub const FLAG_TYPE_{t}: u8 = {i}' for i, t in enumerate(TYPES)]
table('FLAG_NAMES', 'str', [text(n.replace('_', '-')) for n, *_ in rows], 6)
table('FLAG_TYPES', 'u8', [str(TYPES.index(t)) for _, t, *_ in rows], 40)
out.append('/// The bits of an f64 for FLAG_TYPE_FLOAT, an index of FLAG_STRINGS for FLAG_TYPE_STRING, 2 for a MAYBE_BOOL without a value.')
table('FLAG_DEFAULTS', 'u64', [str(v) for *_, v in rows], 20)
out.append('/// The flags that this configuration fixes at their defaults.')
table('FLAG_READ_ONLY', 'u64', [const(n) for n, _, r, _ in rows if r], 4)
out.append('/// Other names of flags.')
table('FLAG_ALIASES', '(str, u64)', [f'({text(a.replace("_", "-"))}, {const(p)})' for a, p in aliases], 3)

# ---- implications
source = re.sub(r'\s+', ' ', expand(['FLAG_MODE_DEFINE_IMPLICATIONS']))
def split(s):
    r, depth, last, quoted = [], 0, 0, False
    for i, c in enumerate(s):
        if c == '"': quoted = not quoted
        if quoted: continue
        depth += (c in '({[') - (c in ')}]')
        if c == ',' and depth == 0: r.append(s[last:i].strip()); last = i + 1
        if depth < 0: return r + [s[last:i].strip()]
def premise(c):
    c = re.sub(r'!FlagValueEquals\(v8_flags\.(\w+)\.value\(\), FLAGDEFAULT_(\w+)\)', lambda m: f'!f.is_default({const(m[1])})', c)
    c = c.replace('v8_flags.', '').replace('.value()', '')
    c = re.sub(r'\b([a-z]\w*) ?([<>]=?|==|!=) ?(\w+)', lambda m: f'f.int({const(m[1])}) {m[2]} {number(m[3])}' if m[1] in kinds else sys.exit('premise ' + c), c)
    for w in set(re.findall(r'(?<![\w.])[a-z]\w*(?!\w*\()', c)) - {'f', 'is_default', 'int', 'true', 'false'}:
        if w not in kinds: sys.exit('premise ' + c)
        if kinds[w] == 'MAYBE_BOOL': sys.exit('type of premise ' + c)
        c = re.sub(r'(?<![\w.])%s(?!\w)' % w, f'f.on({const(w)})', c)
    c = re.sub(r'\((f\.\w+\(\w+\))\)', r'\1', c)
    return re.sub(r'^\(([^()]*(?:\([^()]*\)[^()]*)*)\)$', r'\1', c)
lines, others = [], []
for m in re.finditer(r'TriggerImplication\(', source):
    c, name, target, _, v, strength = split(source[m.end():])
    # DISALLOW_UNSAFE_FLAG_IF puts two implications in an `if`.
    outer = re.search(r'(?:if \((?:[^(){};]|\([^(){};]*\))*\) \{ )(?:changed \|= TriggerImplication\([^;]*; )?changed \|= $', source[max(0, m.start() - 900):m.start()])
    outer = outer and outer[0][4:outer[0].index(') { ')]
    target = target.split('.')[1]
    v = value(target, defaults[target] if v.startswith('FLAGDEFAULT') else v)
    if name.startswith('NegValuePremiseName'):
        d, a, b = split(name[name.index('(') + 1:])
        # The name of a premise "flag is not its default": "!flag" if the default is true.
        name = b if defaults.get(d[len('FLAGDEFAULT_'):], d) == 'true' else a
    name = ''.join(re.findall(r'"((?:[^"\\]|\\.)*)"', name))
    p = premise(c)
    if outer and outer != 'true' and 'fprintf' not in outer: p = f'({premise(outer)}) && ({p})'
    lines.append(f'    f.imply({p}, {text(name)}, {const(target)}, {v}, {"true" if strength == "kStrongImplication" else "false"})')
imp = ['''/// The implications between V8's flags. Generated by tools/flags/gen_flags.py.
/// Port of the implications in V8 src/flags/flag-definitions.h
namespace v8

/// Runs every implication once.
fn FlagImplications.run_all(mut f: FlagImplications) needs { Rt } {''']
size = 100
for i in range(0, len(lines), size): imp.append(f'    f.run_{i // size}()')
imp.append('}')
for i in range(0, len(lines), size): imp += [f'fn FlagImplications.run_{i // size}(mut f: FlagImplications) needs {{ Rt }} {{'] + lines[i:i + size] + ['}']
out.append('/// Texts of defaults and implied values. 0 is a null pointer.')
table('FLAG_STRINGS', 'str', [text(s or '') for s in strings], 8)
open(OUT + '/src/flags/flag_list.blood', 'w').write('\n'.join(out) + '\n')
open(OUT + '/src/flags/flag_implications.blood', 'w').write('\n'.join(imp) + '\n')
print(len(rows), 'flags,', len(aliases), 'aliases,', len(lines), 'implications')
