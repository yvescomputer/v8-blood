#!/usr/bin/env python3
"""Writes src/third_party/llvm_libc/tables_*.blood from the headers of LLVM libc (src/__support/math).

usage: python3 -I test/numeric/gen_libm_tables.py <llvm-libc>/src/__support/math

Doubles become the shortest decimals that read back as the same double. Tables of double-doubles are
flat, low part first as in C++; those of 128-bit dyadic floats are flat with three words an entry:
the exponent's low 32 bits with the sign in bit 63, then the mantissa's high and low words. Tables
of 64 to 256-bit fixed-point numbers are flat words, lowest first as in C++.
"""
import re
import sys

SRC = sys.argv[1]
OUT = 'src/third_party/llvm_libc/'
D, DD, F, I, TD, RR, W = 'double', 'dd', 'dyadic', 'int', 'td', 'logrr', 'words'
FILES = {
    'trig': [('range_reduction_double_common', 'ONE_TWENTY_EIGHT_OVER_PI', D), ('range_reduction_double_common', 'SIN_K_PI_OVER_128_F128', F),
             ('range_reduction_double_nofma', 'SIN_K_PI_OVER_128', DD), ('sincos_eval', 'SIN_COEFFS', F), ('sincos_eval', 'COS_COEFFS', F),
             ('tan', 'TAN_COEFFS', F)],
    'atrig': [('asin_utils', 'ASIN_COEFFS', D), ('asin_utils', 'ASIN_COEFFS_F128', F), ('atan_utils', 'ATAN_I', DD), ('atan_utils', 'ATAN_I_F128', F),
              ('atan_utils', 'ATAN_POLY_F128', F), ('atan_utils', 'ATAN_COEFFS', D), ('atan_utils', 'ATAN_K_OVER_16', D)],
    'exp': [('exp_utils', 'EXP2_MID', DD), ('exp_constants', 'EXP2_MID1', TD), ('exp_constants', 'EXP2_MID2', TD), ('expm1', 'COEFFS_DD', DD),
            ('expm1', 'COEFFS_128', F), ('exp2_accurate_128', 'EXP2_MID_FRAC128', W), ('exp2_accurate_128', 'EXP2_POLY_128', W),
            ('sinhcosh_accurate_128', 'SINH_SMALL_POLY_128', W), ('sinhcosh_accurate_128', 'EXP2_SINH_W_128', W),
            ('sinhcosh_accurate_128', 'EXP2_SINH_W_LO64', W), ('sinhcosh_accurate_128', 'EXP2_COSH_W_128', W),
            ('sinhcosh_accurate_128', 'EXP2_COSH_W_LO64', W), ('tanh_accurate_128', 'TANH_SMALL_W_128', W),
            ('tanh_accurate_128', 'TANH_SMALL_W_LO64', W)],
    'pow': [('pow_accurate_256', 'LOG2_R1_FRAC256', W), ('pow_accurate_256', 'LOG2_R2_FRAC256', W), ('pow_accurate_256', 'LOG2_POLY_256', W),
            ('pow_accurate_256', 'LOG2_POLY_128', W), ('pow_accurate_256', 'LOG2_POLY_64', W), ('pow_accurate_256', 'EXP2_POLY_256', W),
            ('pow_accurate_256', 'EXP2_POLY_128', W, 'POW_EXP2_POLY_128')],
    'log_common': [('common_constants', 'LOG_COEFFS', D), ('common_constants', 'RD', D), ('common_constants', 'CD', D),
                   ('common_constants', 'LOG_R_DD', DD), ('common_constants', 'S2', I), ('common_constants', 'S3', I), ('common_constants', 'S4', I),
                   ('pow_utils', 'LOG2_R_DD', DD), ('pow_utils', 'RD_SMALL_K', I)],
    'log': [('log', 'LOG_TABLE', RR), ('log', 'BIG_COEFFS', F, 'LOG_BIG_COEFFS')],
    'log2': [('log2', 'LOG2_TABLE', RR), ('log2', 'LOG_R1', DD, 'LOG2_LOG_R1'), ('log2', 'BIG_COEFFS', F, 'LOG2_BIG_COEFFS')],
    'log10': [('log10', 'LOG10_TABLE', RR), ('log10', 'BIG_COEFFS', F, 'LOG10_BIG_COEFFS')],
    'log1p': [('log1p', 'R1', D, 'LOG1P_R1'), ('log1p', 'RCM1', D, 'LOG1P_RCM1'), ('log1p', 'LOG_R1_DD', DD, 'LOG1P_LOG_R1_DD'),
              ('log1p', 'P_COEFFS', D, 'LOG1P_P_COEFFS'), ('log1p', 'LOG_R1', F, 'LOG1P_LOG_R1'), ('log1p', 'S2', D, 'LOG1P_S2'),
              ('log1p', 'LOG_R2', F, 'LOG1P_LOG_R2'), ('log1p', 'S3', D, 'LOG1P_S3'), ('log1p', 'LOG_R3', F, 'LOG1P_LOG_R3'),
              ('log1p', 'BIG_COEFFS', F, 'LOG1P_BIG_COEFFS')],
}


def leaf(t):
    t = t.strip().replace("'", '')
    if t == 'Sign::POS':
        return 0
    if t == 'Sign::NEG':
        return 1
    t = re.sub(r'(_u128|ULL|U)$', '', t)
    if 'p' in t or '.' in t:
        neg = t.startswith('-')
        v = float.fromhex(t.lstrip('-')) if '0x' in t else float(t.lstrip('-'))
        return -v if neg else v
    return int(t, 0)


def tree(s):
    """The initializer list `s` as nested lists."""
    stack = [[]]
    word = ''
    for c in s:
        if c in '{},':
            if word.strip():
                stack[-1].append(leaf(word))
            word = ''
            if c == '{':
                stack.append([])
            elif c == '}':
                top = stack.pop()
                stack[-1].append(top)
        else:
            word += c
    if word.strip():
        stack[-1].append(leaf(word))
    assert len(stack) == 1
    return stack[0]


def flat(t):
    return [y for x in t for y in flat(x)] if isinstance(t, list) else [t]


def initializer(header, name):
    s = open(f'{SRC}/{header}.h').read()
    s = re.sub(r'//.*|/\*.*?\*/', '', s)
    # Large tables have parts that LIBC_MATH_HAS_SMALL_TABLES removes; keep them.
    s = re.sub(r'^#.*$', '', s, flags=re.M)
    s = re.sub(r'Frac\d+\(([^()]*)\)', r'\1', s)
    m = re.search(r'\b' + name + r'\s*(\[[^=]*\])?\s*=?\s*\{', s)
    i, depth = m.end(), 1
    while depth:
        depth += {'{': 1, '}': -1}.get(s[i], 0)
        i += 1
    return tree(s[m.end():i - 1].replace('{0}', '{0.0}'))


def entries(kind, t):
    v = flat(t)
    if kind in (D, DD, TD):
        return 'f64', [repr(float(x)) for x in v]
    if kind == W:
        return 'u64', [f'0x{int(x):x}' for x in v]
    if kind == I:
        return 'i32', [str(int(x)) for x in v]
    words = []
    assert len(v) % 3 == 0
    for sign, exp, mant in zip(v[::3], v[1::3], v[2::3]):
        # DyadicFloat's constructor normalizes.
        if mant:
            shift = 128 - mant.bit_length()
            mant, exp = mant << shift, exp - shift
        words += [(exp & 0xFFFFFFFF) | (sign << 63), mant >> 64, mant & (2**64 - 1)]
    return 'u64', [f'0x{w:x}' for w in words]


def emit(out, name, ty, items):
    out.append(f'priv const {name}: [{ty}; {len(items)}] = [')
    line = '   '
    for x in items:
        if len(line) + len(x) + 2 > 150:
            out.append(line)
            line = '   '
        line += f' {x},'
    out += [line, ']', '']


for file, tables in FILES.items():
    headers = sorted({t[0] for t in tables})
    out = ['/// Port of LLVM libc ' + ', '.join(f'src/__support/math/{h}.h' for h in headers) + ' (tables)', '///',
           '/// Generated by test/numeric/gen_libm_tables.py, which describes the layout.', 'namespace v8.third_party.llvm_libc', '']
    for t in tables:
        header, name, kind = t[:3]
        blood = t[3] if len(t) > 3 else name
        init = initializer(header, name)
        if kind == RR:
            steps = [x for x in init if x]
            assert [len(x) // (3 if not isinstance(x[0], list) else 1) for x in steps] == [128, 193, 161, 130], [len(x) for x in steps]
            for i, x in enumerate(steps):
                emit(out, f'{blood}_{i + 1}', *entries(F, x))
        else:
            emit(out, blood, *entries(kind, init))
    open(f'{OUT}tables_{file}.blood', 'w').write('\n'.join(out).rstrip('\n') + '\n')
