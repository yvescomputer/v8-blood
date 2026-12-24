// Strings, regular expressions, a tokenizer and parser, JSON, template literals
const words = 'the quick brown fox jumps over a lazy dog while seven wizards mix jugs of vodka and quartz'.split(' ');
let seed = 7; const rnd = n => (seed = (seed * 16807) % 2147483647) % n;
let doc = '';
for (let i = 0; i < 4000; i++) doc += words[rnd(words.length)] + (i % 11 == 0 ? '.\n' : ' ');
const freq = {};
for (const w of doc.split(/\s+/)) { const k = w.replace(/[^a-z]/g, ''); if (k) freq[k] = (freq[k] || 0) + 1; }
const top = Object.entries(freq).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 5);
function tokenize(s) { const out = []; let i = 0; while (i < s.length) { const c = s[i]; if (c == ' ') { i++; continue; } if (c >= '0' && c <= '9') { let j = i; while (j < s.length && (s[j] >= '0' && s[j] <= '9' || s[j] == '.')) j++; out.push({ type: 'num', value: parseFloat(s.slice(i, j)) }); i = j; } else if (/[a-z]/.test(c)) { let j = i; while (j < s.length && /[a-z0-9]/.test(s[j])) j++; out.push({ type: 'id', value: s.substring(i, j) }); i = j; } else { out.push({ type: 'op', value: c }); i++; } } return out; }
class Parser { constructor(t) { this.t = t; this.i = 0; } peek() { return this.t[this.i]; } next() { return this.t[this.i++]; } expr() { let l = this.term(); while (this.peek() && (this.peek().value === '+' || this.peek().value === '-')) { const op = this.next().value; l = { op, l, r: this.term() }; } return l; } term() { let l = this.atom(); while (this.peek() && (this.peek().value === '*' || this.peek().value === '/')) { const op = this.next().value; l = { op, l, r: this.atom() }; } return l; } atom() { const t = this.next(); if (t.value === '(') { const e = this.expr(); this.next(); return e; } return t; } }
function run(e, env) { if (e.type === 'num') return e.value; if (e.type === 'id') return env[e.value] ?? 0; const l = run(e.l, env), r = run(e.r, env); switch (e.op) { case '+': return l + r; case '-': return l - r; case '*': return l * r; case '/': return l / r; } throw new Error('op ' + e.op); }
let sum = 0;
for (let i = 0; i < 300; i++) { const src = `(a + ${i}) * b2 - ${i % 7}.5 / (c + 1) + ${i} * (b2 - a)`; sum += run(new Parser(tokenize(src)).expr(), { a: i, b2: 2, c: i & 3 }); }
let size = 0;
for (let i = 0; i < 25; i++) { const o = { id: i, tags: words.slice(0, 6), nested: { x: i / 3, ok: i % 2 == 0, none: null, list: Array.from({ length: 30 }, (_, k) => ({ k, s: 'v' + k })) } }; const s = JSON.stringify(o); size += s.length + JSON.parse(s).nested.list.length + JSON.stringify(o, null, 2).length; }
let codes = 0; for (let i = 0; i < doc.length; i++) codes = (codes * 31 + doc.charCodeAt(i)) | 0;
const caps = doc.replace(/\b([a-z])([a-z]*)/g, (m, x, y) => x.toUpperCase() + y); let dates = 0;
for (let i = 0; i < 1500; i++) { const m = /^(?<y>\d{4})-(\d\d)-(\d\d)$/.exec(`20${10 + i % 80}-0${1 + i % 9}-1${i % 10}`); dates += +m.groups.y + m[2].length; }
print(JSON.stringify(top), sum.toFixed(3), size, codes, caps.length, caps.indexOf('Vodka'), dates, doc.toUpperCase().split('\n').map(l => l.trim()).filter(Boolean).join('|').length);
