// Prints the numbers that src/strings/unicode_text_tests.blood expects: hashes of what this Node makes of every code point and of
// pseudo-random strings.
const mask = (1n << 64n) - 1n;
class Hash {
  h = 0xcbf29ce484222325n;
  text(s) { for (let i = 0; i < s.length; i++) this.unit(s.charCodeAt(i)); this.unit(0xffff); }
  unit(u) { this.h = ((this.h ^ BigInt(u)) * 0x100000001b3n) & mask; }
}
const forms = [s => s.toLowerCase(), s => s.toUpperCase(), ...['NFC', 'NFD', 'NFKC', 'NFKD'].map(f => s => s.normalize(f))];
const all = forms.map(f => {
  const h = new Hash();
  for (let c = 0; c < 0x110000; c++) h.text(f(String.fromCodePoint(c)));
  return h.h;
});
const pool = [0x61, 0x41, 0x3a3, 0x301, 0x323, 0x345, 0x1100, 0x1161, 0x11a8, 0xac00, 0x27, 0x20, 0x1e0a, 0x307, 0xd800, 0xdc00, 0x5d0, 0x5b8,
  0x1d15e, 0x1d165, 0xfb01, 0x2126, 0x10400, 0xdf, 0x130, 0x1f88, 0x3b1, 0x9c7, 0x9be, 0x1109a, 0x110ba, 0x2e, 0xad, 0x327];
const random = forms.map(f => {
  const h = new Hash();
  let x = 1;
  for (let n = 0; n < 20000; n++) {
    let s = '';
    x = (x * 48271) % 2147483647;
    for (let k = x % 8; k >= 0; k--) { x = (x * 48271) % 2147483647; s += String.fromCodePoint(pool[x % pool.length]); }
    h.text(f(s));
  }
  return h.h;
});
console.log(process.versions.unicode, all.map(h => '0x' + h.toString(16)).join(', '));
console.log(random.map(h => '0x' + h.toString(16)).join(', '));
console.log(pool.length);
