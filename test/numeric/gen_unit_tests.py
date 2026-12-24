"""Translates V8's unit tests of bignum, dtoa, ieee754 and conversions into Blood: gen_unit_tests.py <v8 checkout>

The statements of these tests are all of a few forms. Any other statement is an error.
The tables of gay-*.cc aren't translated: gay.mjs reads them.
"""
import re, struct, sys

base = sys.argv[1] + '/test/unittests/base/'
OUT = __file__.rsplit('/test/', 1)[0] + '/src/'

def statements(path):
    """(test name, [statement]) for each TEST_F, without comments."""
    text = re.sub(r'//[^\n]*', '', open(base + path).read())
    for m in re.finditer(r'TEST(?:_F)?\(\w+, (\w+)\) \{\n(.*?)\n\}\n', text, re.S):
        yield m[1], [re.sub(r'\s+', ' ', s).strip() for s in re.split(r'[;{}]', m[2]) if s.strip()]

def number(s): return s.replace("'", '_').replace('u', '').replace('U', '').replace('L', '')

def bignum():
    out = ['/// Tests of [[Bignum]], translated from V8 test/unittests/base/bignum-unittest.cc by',
           '/// test/numeric/gen_unit_tests.py', 'namespace v8.base.numbers', '',
           'priv fn is_hex(b: Bignum, digits: str) -> bool { b.to_hex_string() == digits }']
    for name, body in statements('bignum-unittest.cc'):
        out += ['', f'test "BignumTest.{name}" {{']
        for s in body:
            s = re.sub(r'" "', '', s)
            if re.fullmatch(r'char buffer\[kBufferSize\]', s): continue
            if m := re.fullmatch(r'Bignum (\w+)', s): r = f'let {m[1]} = Bignum.new()'
            elif m := re.fullmatch(r'AssignHexString\(&(\w+), "(\w+)"\)', s): r = f'{m[1]}.assign_hex_string(b"{m[2]}")'
            elif m := re.fullmatch(r'EXPECT_TRUE\((\w+)\.ToHexString\(buffer, kBufferSize\)\)', s): shown = m[1]; continue
            elif m := re.fullmatch(r'EXPECT_EQ\(0, strcmp\( ?"(\w+)", buffer\)\)', s): r = f'assert is_hex({shown}, "{m[1]}")'
            elif m := re.fullmatch(r"(?:uint64_t )?big = ([\w']+)", s): big = number(m[1]); continue
            elif m := re.fullmatch(r"(\w+)\.(\w+)\(([\w', *+]+)\)", s):
                f = {'AssignUInt16': 'assign_u16', 'AssignUInt64': 'assign_u64', 'AssignBignum': 'assign_bignum', 'AddBignum': 'add_bignum',
                     'SubtractBignum': 'subtract_bignum', 'ShiftLeft': 'shift_left', 'MultiplyByUInt32': 'multiply_by_u32',
                     'MultiplyByUInt64': 'multiply_by_u64', 'AssignPowerUInt16': 'assign_power_u16'}[m[2]]
                args = ', '.join(big if a == 'big' else number(a) if a[0].isdigit() else a for a in m[3].split(', '))
                r = f'{m[1]}.{f}({args})'
            elif m := re.fullmatch(r'(\w+)\.Square\(\)', s): r = f'{m[1]}.square()'
            elif m := re.fullmatch(r'EXPECT_EQ\((\w+), (\w+)\.DivideModuloIntBignum\((\w+)\)\)', s): r = f'assert {m[2]}.divide_modulo_int_bignum({m[3]}) == {m[1]}'
            elif m := re.fullmatch(r'EXPECT_EQ\(([-+]?\d), Bignum::(Plus)?Compare\(([\w, ]+)\)\)', s):
                r = f'assert Bignum.{"plus_" if m[2] else ""}compare({m[3]}) == {m[1].lstrip("+")}'
            elif m := re.fullmatch(r'EXPECT_TRUE\((!)?Bignum::(Plus)?(Equal|LessEqual|Less)\(([\w, ]+)\)\)', s):
                op = {('Equal', None): '== 0', ('LessEqual', None): '<= 0', ('Less', None): '< 0', ('Equal', '!'): '!= 0', ('LessEqual', '!'): '> 0', ('Less', '!'): '>= 0'}[m[3], m[1]]
                r = f'assert Bignum.{"plus_" if m[2] else ""}compare({m[4]}) {op}'
            else: raise SystemExit(f'{name}: {s}')
            out.append('    ' + r)
        out.append('}')
    open(OUT + 'base/numbers/bignum_tests.blood', 'w').write('\n'.join(out) + '\n')

def dtoa():
    out = ['/// Tests of the dtoa functions, translated from V8 test/unittests/base/{bignum-dtoa, dtoa, fast-dtoa,',
           '/// fixed-dtoa}-unittest.cc by test/numeric/gen_unit_tests.py', 'namespace v8.base.numbers', '', '''/// A call with the digits and the decimal point that it must give. V8's tests leave some points out, and
/// remove zeros at the end of digits where `trim` is set. The fast functions can fail where `may_fail` is.
priv struct DtoaCase { bits: u64, mode: DtoaMode, requested: u64, digits: str, point: Option<i32>, trim: bool, may_fail: bool }

priv fn DtoaCase.check(c: DtoaCase, r: Decimal, buffer: [u8]) {
    let n = r.length
    if c.mode == .Precision { assert n <= c.requested }
    if c.mode == .Fixed { assert n.to_i32() - r.point <= c.requested.to_i32() }
    while c.trim && n > 0 && buffer[n - 1] == '0' { n -= 1 }
    assert std.text.from_utf8_lossy(buffer[0..n]) == c.digits
    if c.point is .Some(p) { assert r.point == p }
    // Nothing is left of a number that is too small.
    if c.digits.is_empty() { assert r.point <= -c.requested.to_i32() }
}''']
    for path, call in [('bignum-dtoa', 'bignum_dtoa(f64.from_bits(c.bits), c.mode, c.requested, mut buffer)'),
                       ('dtoa', 'double_to_ascii(f64.from_bits(c.bits).abs(), c.mode, c.requested, mut buffer)'), ('fast-dtoa', None), ('fixed-dtoa', None)]:
        for name, body in statements(path + '-unittest.cc'):
            if 'Gay' in name: continue
            rows, env, row = [], {}, None
            def value(e):
                if e in env: return env[e]
                if m := re.fullmatch(r"Double\((\w+)\)\.value\(\)", e): return struct.unpack('<d', struct.pack('<Q', env[m[1]]))[0]
                e = e.replace("'", '')
                return int(e, 16) if e.startswith('0x') else float(e)
            for s in body:
                if re.match(r'(char buffer_container|(base::)?Vector<char> buffer|int (length|point|status|sign)$)', s): continue
                if m := re.fullmatch(r'(?:double|uint64_t)? ?(\w+) = ([^(]+|Double\(\w+\)\.value\(\))', s): env[m[1]] = value(m[2]); continue
                if m := re.fullmatch(r'(?:CHECK\(|status = )?(?:BignumDtoa|DoubleToAscii|FastDtoa|FastFixedDtoa)\( ?([^,]+), (?:\w+_DTOA_|DTOA_)?(?:(SHORTEST|FIXED|PRECISION), )?(\d+), buffer, (?:&sign, )?&length, &point\)\)?', s):
                    row = [abs(value(m[1])), (m[2] or 'FIXED').capitalize(), m[3], None, None, False, False]
                    rows.append(row); continue
                if s == 'if (status)': row[6] = True; continue
                if re.fullmatch(r'TrimRepresentation\(buffer\.begin\(\)\)', s): row[5] = True; continue
                if m := re.fullmatch(r'CHECK_EQ\(0, strcmp\( ?"(\d*)", buffer\.begin\(\)\)\)', s): row[3] = m[1]; continue
                if m := re.fullmatch(r'CHECK_EQ\((-?\d+), point\)', s): row[4] = m[1]; continue
                # The checks of the length, and of a point with no digits, are in `DtoaCase.check`.
                if re.fullmatch(r'CHECK_GE\(\d+, length( - point)?\)|CHECK_EQ\(1, length\)|CHECK_GE\(-\d+, point\)|CHECK_EQ\([01], sign\)|CHECK\(status\)', s): continue
                raise SystemExit(f'{path} {name}: {s}')
            out += ['', f'test "{name}" {{', f'    let cases: [DtoaCase; {len(rows)}] = [']
            for v, mode, digits, want, point, trim, may_fail in rows:
                assert want is not None
                bits = struct.unpack('<Q', struct.pack('<d', v))[0]
                p = f'.Some({point})' if point is not None else '.None'
                out.append(f'        DtoaCase {{ bits: 0x{bits:016X}, mode: .{mode}, requested: {digits}, digits: "{want}", point: {p}, trim: {str(trim).lower()}, may_fail: {str(may_fail).lower()} }},')
            out += ['    ]', '    for i in 0..cases.len() {', '        let c = cases[i]', '        let buffer = [0u8; 500]']
            if call: out.append(f'        c.check({call}, buffer)')
            else:
                if path == 'fixed-dtoa': f = 'fast_fixed_dtoa(f64.from_bits(c.bits), c.requested, mut buffer)'
                elif 'Shortest' in name: f = 'fast_dtoa_shortest(f64.from_bits(c.bits), mut buffer)'
                else: f = 'fast_dtoa_precision(f64.from_bits(c.bits), c.requested, mut buffer)'
                out += [f'        let r = {f}', '        if r is .Some(d) { c.check(d, buffer) } else { assert c.may_fail }']
            out += ['    }', '}']
    open(OUT + 'base/numbers/dtoa_tests.blood', 'w').write('\n'.join(out) + '\n')

def bits(x):
    b = struct.unpack('<Q', struct.pack('<d', x))[0]
    return f'f64.from_bits(0x{b:016X})'

def ieee754():
    env = {'kE': 2.718281828459045, 'kPI': 3.141592653589793, 'kTwo120': 1.329227995784916e+36, 'kInfinity': float('inf'), 'kQNaN': float('nan')}
    def value(e):
        # A signaling NaN has the quiet bit clear.
        if e == 'kSNaN': return 'f64.from_bits(0x7FF4000000000000)'
        assert re.fullmatch(r'[-+*/ .\w]+', e), e
        return bits(float(eval(e, {}, env)))
    def call(e):
        m = re.fullmatch(r'(\w+)\((.*)\)', e)
        if m[1] == 'Divide' or re.match(r'1 / ', e): raise SystemExit(e)
        return f'{m[1]}({", ".join(value(a) for a in m[2].split(", "))})'
    out = ['/// Tests of src/base/ieee754, translated from V8 test/unittests/base/ieee754-unittest.cc by',
           '/// test/numeric/gen_unit_tests.py', 'namespace v8.base.ieee754', '', '''/// `EXPECT_DOUBLE_EQ`: at most 4 units in the last place apart. No case here is around zero.
priv fn is_near(x: f64, y: f64) -> bool { (x.to_bits().to_i64() - y.to_bits().to_i64()).abs() <= 4 }''']
    for name, body in statements('ieee754-unittest.cc'):
        out += ['', f'test "Ieee754.{name}" {{']
        for s in body:
            if m := re.fullmatch(r'EXPECT_THAT\((.*), IsNaN\(\)\)', s): r = f'{call(m[1])}.is_nan()'
            elif m := re.fullmatch(r'EXPECT_THAT\((.*), BitEq\((.*)\)\)', s): r = f'{call(m[1])}.to_bits() == {value(m[2])}.to_bits()'
            elif m := re.fullmatch(r'EXPECT_THAT\((.*\)), ([^)]*)\)', s): r = f'{call(m[1])} == {value(m[2])}'
            elif m := re.fullmatch(r'EXPECT_EQ\(([^,]*), (?:Divide\(1\.0, |1 / )(\w+\([^()]*\))\)?\)', s): r = f'1.0 / {call(m[2])} == {value(m[1])}'
            elif m := re.fullmatch(r'EXPECT_EQ\(([^,]*), (.*)\)', s): r = f'{call(m[2])} == {value(m[1])}'
            elif m := re.fullmatch(r'EXPECT_DOUBLE_EQ\(([^,]*), (.*)\)', s): r = f'is_near({call(m[2])}, {value(m[1])})'
            elif m := re.fullmatch(r'EXPECT_(GE|LE)\((.*\)), (.*\))\)', s): r = f'{call(m[2])} {">=" if m[1] == "GE" else "<="} {call(m[3])}'
            else: raise SystemExit(f'{name}: {s}')
            out.append('    assert ' + r)
        out.append('}')
    open(OUT + 'base/ieee754_tests.blood', 'w').write('\n'.join(out) + '\n')

def conversions():
    flags = {'ALLOW_NON_DECIMAL_PREFIX': '.AllowNonDecimalPrefix', 'ALLOW_TRAILING_JUNK': '.AllowTrailingJunk', 'NO_CONVERSION_FLAG': '.NoConversionFlag'}
    functions = {'HexStringToDouble': 'hex', 'OctalStringToDouble': 'octal', 'BinaryStringToDouble': 'binary', 'ImplicitOctalStringToDouble': 'implicit_octal'}
    out = ['/// Tests of [[string_to_double]] and others, translated from V8',
           '/// test/unittests/numbers/conversions-unittest.cc by test/numeric/gen_unit_tests.py', 'namespace v8.numbers']
    for name, body in statements('../numbers/conversions-unittest.cc'):
        # The others are in conversions_tests.blood.
        if not any('StringToDouble' in s for s in body): continue
        out += ['', f'test "ConversionsTest.{name}" {{']
        num = None
        for s in body:
            s = re.sub(r'(?<=[\w.])" "(?=[\w.])', '', s)
            if m := re.fullmatch(r'char num\[\] = "([^"]*)"', s): num = m[1]; continue
            if s.startswith("num[sizeof(num) - 8] = '1'"): num = num[:-7] + '1' + num[-6:]; continue
            if s == 'const double x = 010000000000': continue
            if m := re.fullmatch(r'CHECK_EQ\((.*?), (\w+)\(base::OneByteVector\( ?"(\w+)" ?\)\)\)', s):
                want = float(0o10000000000 ** 5) if m[1].startswith('x') else float(m[1])
                r = f'{functions[m[2]]}_string_to_double(b"{m[3]}") == {bits(want)}'
            elif m := re.fullmatch(r'CHECK_EQ\((.*?), StringToDouble\((?:"([^"]*)"|num), (\w+)\)\)', s):
                text = m[2] if m[2] is not None else num
                r = f'string_to_double(std.bytes.of_str("{text}"), {flags[m[3]]}, 0.0) == {bits(float(m[1]))}'
            elif m := re.fullmatch(r'CHECK\(std::isnan\(StringToDouble\("([^"]*)", (\w+)(, std::numeric_limits<double>::quiet_NaN\(\))?\)\)\)', s):
                r = f'string_to_double(std.bytes.of_str("{m[1]}"), {flags[m[2]]}, {"std.f64.NAN" if m[3] else "0.0"}).is_nan()'
            else: raise SystemExit(f'{name}: {s}')
            out.append('    assert ' + r)
        out.append('}')
    open(OUT + 'numbers/string_to_double_tests.blood', 'w').write('\n'.join(out) + '\n')

bignum()
dtoa()
ieee754()
conversions()
