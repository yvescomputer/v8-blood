// Arrays with callbacks, sorting, Map and Set, spread, destructuring, generators, promises, a heap, trees and graphs
const people = Array.from({ length: 1200 }, (_, i) => ({ id: i, age: (i * 37) % 80, name: 'n' + ((i * 7919) % 1200), tags: [i % 5, i % 7] }));
let out = 0;
for (let r = 0; r < 8; r++) {
  const adults = people.filter(p => p.age >= 18).map(({ id, age, ...rest }) => ({ id, age, ...rest })).sort((a, b) => a.age - b.age || a.id - b.id);
  const by = adults.reduce((m, p) => { (m[p.age] ||= []).push(p.id); return m; }, {});
  for (const k in by) out += by[k].length * k;
  out += adults.findIndex(p => p.name === 'n77') + adults.some(p => p.age > 78) + adults.flatMap(p => p.tags).includes(6);
  const names = people.map(p => p.name).sort(); out += names[3].length;
  const s = new Set(people.map(p => p.age)), m = new Map(people.map(p => [p.name, p]));
  for (const [k, v] of m) if (s.has(v.id)) out++;
  m.forEach((v, k) => { if (v.id % 2) m.delete(k); }); out += m.size;
}
function* walk(t) { if (t) { yield* walk(t.l); yield t.v; yield* walk(t.r); } }
function insert(t, v) { if (!t) return { v, l: null, r: null }; if (v < t.v) t.l = insert(t.l, v); else t.r = insert(t.r, v); return t; }
let tree = null, seed = 3; for (let i = 0; i < 1800; i++) tree = insert(tree, (seed = seed * 48271 % 2147483647) % 10007);
let prev = -1; for (const v of walk(tree)) { if (v < prev) throw 1; prev = v; out += v & 1; }
class Heap { constructor() { this.a = []; } push(x) { const a = this.a; let i = a.length; a.push(x); while (i > 0) { const p = (i - 1) >> 1; if (a[p].d <= a[i].d) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } } pop() { const a = this.a, top = a[0], last = a.pop(); if (a.length) { a[0] = last; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= a.length) break; if (c + 1 < a.length && a[c + 1].d < a[c].d) c++; if (a[i].d <= a[c].d) break; const t = a[i]; a[i] = a[c]; a[c] = t; i = c; } } return top; } }
const N = 900, edges = Array.from({ length: N }, (_, i) => [[(i * 3 + 1) % N, i % 13 + 1], [(i * 7 + 2) % N, i % 5 + 1], [(i + 1) % N, 9]]);
for (let s = 0; s < 6; s++) { const dist = new Array(N).fill(Infinity), h = new Heap; dist[s] = 0; h.push({ n: s, d: 0 }); while (h.a.length) { const { n, d } = h.pop(); if (d > dist[n]) continue; for (const [to, w] of edges[n]) if (d + w < dist[to]) { dist[to] = d + w; h.push({ n: to, d: d + w }); } } out += dist.reduce((x, y) => x + y); }
const life = Array.from({ length: 40 }, (_, y) => Array.from({ length: 40 }, (_, x) => (x * y + x) % 3 == 0 ? 1 : 0)); let g = life;
for (let i = 0; i < 6; i++) g = g.map((row, y) => row.map((c, x) => { let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) n += g[(y + dy + 40) % 40][(x + dx + 40) % 40]; return n == 3 || (c && n == 2) ? 1 : 0; }));
const sleep = v => new Promise(r => r(v));
async function job(i) { let s = 0; for (let k = 0; k < 6; k++) s += await sleep(i + k); return s; }
Promise.all(Array.from({ length: 400 }, (_, i) => job(i))).then(r => print(out, g.flat().join('').length, r.reduce((a, b) => a + b)));
