// JSON texts, strings, raw JSON and error messages against Node.
import { check, N, rand, int, pick, units, hex, randomDouble } from './lib.mjs';

const only = process.argv.slice(2);
const run = (name, make) => { if (!only.length || only.includes(name)) check(name, N, make); };

const chars = ['a', 'b', 'Z', '0', '7', ' ', '"', '\\', '/', '\b', '\t', '\n', '\f', '\r', '\0', '\x1f', '\x7f', '\xe9', '\xff', '\u0100', '\u2028', '\ud83d\ude00', '\ud83d', '\udc00', '\uffff'];
const text = () => {
  let s = '';
  const plain = int(2);
  for (let n = int(pick([3, 12, 40])); n > 0; n--) s += plain && int(12) ? String.fromCharCode(97 + int(26)) : pick(chars);
  return s;
};
// A string literal in which some characters are escaped without need.
const literal = (s) => {
  let r = '"';
  for (const c of Array.from({ length: s.length }, (_, i) => s[i])) {
    const code = c.charCodeAt(0);
    if (int(8) === 0) { const h = code.toString(16).padStart(4, '0'); r += '\\u' + (int(2) ? h : h.toUpperCase()); }
    else if (code < 0x20 || c === '"' || c === '\\') r += JSON.stringify(c).slice(1, -1);
    else r += c === '/' && int(2) ? '\\/' : c;
  }
  return r + '"';
};
const digits = (n) => { let s = ''; while (s.length < n) s += int(10); return s; };
const number = () => {
  switch (int(6)) {
    case 0: return String(int(1000));
    case 1: return `${pick(['', '-'])}${1 + int(9)}${digits(int(25))}`;
    case 2: return `${pick(['', '-'])}${int(10)}.${digits(1 + int(25))}${pick(['', 'e5', 'E-7', 'e+300', 'e-330'])}`;
    case 3: return String(randomDouble()).replace('+', pick(['', '+']));
    case 4: return pick(['0', '-0', '0.0', '-0.0', '0e5', '-0e-5', '2147483647', '2147483648', '-2147483648', '-2147483649', '1e2', '1.5e1', '1e400', '-1e400', '5e-324', '1e-400', '999999999', '9999999999', '100000000']);
    default: return randomDouble().toExponential();
  }
};
const space = () => (int(3) ? '' : pick([' ', '\n', '\t', '\r', '\r\n', '  ', ' \n ']));
let nextKey = 0;
// Keys are different, and none is an index, so that objects keep the order of their properties.
const key = () => literal(`${text().replace(/\d/g, '')}k${nextKey++}`);
const value = (depth) => {
  const k = int(depth > 0 ? 8 : 5);
  if (k < 2) return number();
  if (k < 4) return literal(text());
  if (k === 4) return pick(['true', 'false', 'null']);
  const n = int(5), parts = [];
  for (let i = 0; i < n; i++) parts.push(space() + (k < 6 ? value(depth - 1) : `${key()}${space()}:${space()}${value(depth - 1)}`) + space());
  const body = n ? parts.join(',') : space();
  return k < 6 ? `[${body}]` : `{${body}}`;
};
const junk = ['"', '\\', '{', '}', '[', ']', ',', ':', '-', '+', '.', 'e', 'E', '0', '01', '1', 't', 'tru', 'nul', 'x', "'", ' ', '\n', '\r\n', '\u00a0', '\u0100', '\\u12', '\\x', '\0', '/', 'NaN', '\ud83d\ude00'];
const damage = (s) => {
  for (let n = 1 + int(2); n > 0; n--) {
    const at = int(s.length + 1);
    s = pick([s.slice(0, at), s.slice(0, at) + pick(junk) + s.slice(at), s.slice(0, at) + pick(junk) + s.slice(at + 1), s.slice(0, at) + s.slice(at + 1)]);
  }
  return s;
};
const outcome = (f) => { try { return f(); } catch (e) { return String(e); } };
// Damage may make keys equal or indices, which changes the order: write what was parsed without objects' rules.
const parse = (s) => outcome(() => JSON.stringify(JSON.parse(s)));

run('json', () => { const s = space() + value(3) + space(); return [`json\t${units(s)}`, units(parse(s))]; });
run('jsonerror', () => {
  for (;;) {
    const s = pick([() => damage(value(2)), () => damage(number()), () => damage(literal(text())), () => pick(['undefined', '[object Object]', 'NaN', 'Infinity', '', 'nan', '-', '-Infinity', '"\\', '"\\u', '"\\u00', '1.', '1.e5', '1e', '1e+', '00', '-01', '1e1e'])])();
    const r = parse(s);
    if (r.startsWith('SyntaxError')) return [`json\t${units(s)}`, units(r)];
  }
});
run('jsonkey', () => {
  const s = pick([() => digits(1 + int(12)), () => String(4294967290 + int(10)), () => String(int(100)), () => `${int(100)}${pick(['', 'x', ' ', '\\n'])}`, () => '', () => String(rand() * 2 ** 33)])();
  const l = literal(s);
  return [`json\t${units(`{${l}:1}`)}`, units(JSON.stringify(JSON.parse(`{${l}:1}`)))];
});
run('jsonquote', () => { const s = text() + (int(4) ? '' : text() + text()); return [`jsonquote\t${units(s)}`, units(JSON.stringify(s))]; });
run('rawjson', () => {
  for (;;) {
    let s = pick([number, () => literal(text()), () => pick(['true', 'false', 'null', '{}', '[]', '', 'tru', 'nulll', '"', '1 2'])])();
    if (int(2)) s = damage(s);
    // The builtin itself refuses these first.
    if (/^[\t\n\r ]|[\t\n\r ]$/.test(s)) continue;
    return [`rawjson\t${units(s)}`, units(outcome(() => { JSON.rawJSON(s); return 'o'; }).replace('SyntaxError: ', ''))];
  }
});
run('gap', () => {
  const x = pick([randomDouble(), int(12), rand() * 12, -1, NaN, Infinity, -Infinity, 0.5]);
  return [`gap\t${hex(x)}`, String(JSON.stringify([1], null, x).length === 3 ? 0 : JSON.stringify([1], null, x).length - 5)];
});
