// Integers, doubles, matrices, typed arrays, bit operations
function matmul(a, b, n) { const c = []; for (let i = 0; i < n; i++) { const row = []; for (let j = 0; j < n; j++) { let s = 0; for (let k = 0; k < n; k++) s += a[i][k] * b[k][j]; row.push(s); } c.push(row); } return c; }
const n = 34, a = [], b = [];
for (let i = 0; i < n; i++) { a.push([]); b.push([]); for (let j = 0; j < n; j++) { a[i].push((i * j) % 10); b[i].push(i / (j + 1)); } }
let t = 0;
for (let i = 0; i < 5; i++) t += matmul(a, b, n)[3][4] + matmul(a, a, n)[5][6];
const sieve = new Uint8Array(150000);
let primes = 0;
for (let i = 2; i < sieve.length; i++) { if (sieve[i]) continue; primes++; for (let j = i * i; j < sieve.length; j += i) sieve[j] = 1; }
const f = new Float64Array(2048), g = new Int32Array(2048);
for (let r = 0; r < 14; r++) for (let i = 0; i < f.length; i++) { f[i] = Math.sin(i * 0.01) * r + f[(i + 7) & 2047] * 0.5; g[i] = (g[i] ^ (i * 2654435761)) >>> 5; }
let h = 0x811c9dc5;
for (let i = 0; i < 120000; i++) { h ^= i & 255; h = Math.imul(h, 16777619); h = (h << 13) | (h >>> 19); }
class Vec { constructor(x, y, z) { this.x = x; this.y = y; this.z = z; } add(o) { return new Vec(this.x + o.x, this.y + o.y, this.z + o.z); } scale(k) { return new Vec(this.x * k, this.y * k, this.z * k); } dot(o) { return this.x * o.x + this.y * o.y + this.z * o.z; } }
let p = new Vec(0.1, 0.2, 0.3), v = new Vec(1, -1, 0.5);
for (let i = 0; i < 25000; i++) { p = p.add(v.scale(0.01)); const d = Math.sqrt(p.dot(p)); if (d > 2) v = v.scale(-1); t += d; p.x -= 0.001; }
function collatz(n) { let c = 0; while (n != 1) { n = n % 2 == 0 ? n / 2 : 3 * n + 1; c++; } return c; }
let most = 0;
for (let i = 1; i < 2500; i++) most = Math.max(most, collatz(i));
let x = 1n; for (let i = 1n; i < 200n; i++) x *= i;
print(t.toFixed(6), primes, f[100].toFixed(6), g[77], h, most, String(x).length);
