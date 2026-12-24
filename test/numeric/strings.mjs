// String search, URI functions, UTF-8 and ASCII case conversion against Node.
import { check, N, rand, int, pick, units } from './lib.mjs';

const alphabets = ['ab', 'aab', 'abcdefghij', 'a\u0100', 'ab\u0161\u0061\u0261', '\0a', '\u00ff\u01ff\uff00'];
const text = (n, alphabet) => { let s = ''; for (let i = 0; i < n; i++) s += alphabet[int(alphabet.length)]; return s; };
const latinHex = (s) => Buffer.from(s, 'latin1').toString('hex');

check('indexOf', N, () => {
  const alphabet = pick(alphabets);
  const subject = text(pick([int(5), int(40), int(400), int(3000)]), alphabet);
  let pattern;
  switch (int(4)) {
    case 0: pattern = text(1 + int(12), alphabet); break;
    // Something that is there, with its start changed: near matches make the search change its strategy.
    case 1: { const at = int(subject.length); pattern = subject.slice(at, at + int(400)); break; }
    case 2: { const at = int(subject.length); pattern = pick(alphabet) + subject.slice(at, at + int(400)); break; }
    default: { const at = int(subject.length), s = subject.slice(at, at + 7 + int(20)), k = int(s.length); pattern = s.slice(0, k) + pick(alphabet) + s.slice(k + 1); }
  }
  const start = int(2) ? 0 : int(subject.length + 1);
  return [`search\t${units(subject)}\t${start.toString(16).padStart(8, '0')}${units(pattern)}`, String(subject.indexOf(pattern, start))];
});

const uriPieces = ['a', 'Z', '9', ' ', '%', '%25', '%41', '%2', '%zz', '%u0041', '%u20AC', '%u12', '#', '/', '%23', '%2f', '%C3%A9', '%e2%82%ac', '%F0%9F%98%80', '%C0%80',
  '%ED%A0%80', '%EF%BF%BD', '%FF', '%E2%82', '%F8%80%80%80%80', '%F4%90%80%80', '\u00e9', '\u20ac', '\u{1F600}', '\uD800', '\uDC00', '\u0135', '%\u01350', '\x7f', '\x80'];
const uriText = () => { let s = ''; for (let n = int(8); n >= 0; n--) s += int(12) ? pick(uriPieces.slice(0, pick([19, 35]))) : String.fromCharCode(int(65536)); return s; };
const attempt = (f, s, error) => { try { return units(f(s)); } catch { return error; } };
const isLatin1 = (s) => !/[^\x00-\xff]/.test(s);
for (const f of [encodeURI, encodeURIComponent]) check(f.name, N, () => { const s = uriText(); return [`${f.name}\t${units(s)}`, attempt(f, s, 'error')]; });
for (const f of [decodeURI, decodeURIComponent]) check(f.name, N, () => {
  const s = int(2) ? uriText() : encodeURIComponent(uriText().toWellFormed());
  const r = attempt(f, s, 'none');
  return [`${f.name}\t${units(s)}`, isLatin1(s) ? `${r} ${r}` : r];
});
check('escape', N, () => { const s = uriText(); return [`escape\t${units(s)}`, units(escape(s))]; });
check('unescape', N, () => { const s = uriText(); return [`unescape\t${units(s)}`, s.includes('%') ? units(unescape(s)) : 'none']; });

const lossy = new TextDecoder('utf-8', { ignoreBOM: true }), strict = new TextDecoder('utf-8', { fatal: true });
const utf8Bytes = () => {
  if (int(3) === 0) return Buffer.from(Array.from({ length: int(12) }, () => pick([0x41, 0x80, 0x8f, 0x90, 0x9f, 0xa0, 0xbf, 0xc0, 0xc2, 0xe0, 0xe1, 0xed, 0xef, 0xf0, 0xf1, 0xf4, 0xf5, 0xff])));
  const b = Buffer.from(Array.from({ length: int(12) }, () => String.fromCodePoint(pick([int(128), int(256), int(2048), int(65536), int(0x110000)]))).join('').toWellFormed());
  if (b.length && int(2)) b[int(b.length)] = int(256);
  return int(2) ? b.subarray(0, int(b.length + 1)) : b;
};
check('UTF-8 decoding', N, () => {
  const b = utf8Bytes();
  let ok = '11';
  try { strict.decode(b); } catch { ok = '00'; }
  return [`utf8\t${b.toString('hex')}`, `${units(lossy.decode(b))} ${ok}`];
});
check('UTF-8 encoding', N, () => {
  const s = Array.from({ length: int(12) }, () => String.fromCharCode(pick([int(128), int(2048), int(65536), 0xd800 + int(1024), 0xdc00 + int(1024)]))).join('');
  return [`toutf8\t${units(s)}`, `${Buffer.from(s, 'utf8').toString('hex')}${s.isWellFormed() ? 1 : 0}`];
});
check('ASCII case', N, () => {
  const s = Array.from({ length: int(40) }, () => String.fromCharCode(int(128))).join('');
  return [`case\t${latinHex(s)}`, `${units(s.toLowerCase())} ${units(s.toUpperCase())} `];
});
