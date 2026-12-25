// Stores that turn an object with fast properties into a dictionary. The handler of such a store is only good for objects that are dictionaries already.
function put(o, k, v) { o[k] = v; }
const names = [];
for (let i = 0; i < 200; i++) names.push(i % 9 === 0 ? Symbol('s' + i) : 'p' + i);
for (let i = 0; i < 50; i++) { const o = { ['q' + i]: 1 }; put(o, names[i % 7], i); }
let sum = 0;
const kept = [];
for (let round = 0; round < 60; round++) {
  const o = {};
  for (let i = 0; i < 200; i++) put(o, names[i], i + round);
  kept.push(o);
  for (let i = 0; i < 200; i++) sum += o[names[i]];
}
for (const o of kept) sum += Object.keys(o).length + Object.getOwnPropertySymbols(o).length;
function named(o, v) { o.last = v; }
for (let round = 0; round < 60; round++) {
  const o = {};
  for (let i = 0; i < 100 + round * 3; i++) o['n' + i] = i;
  named(o, round);
  sum += o.last + o.n99;
}
// Always the same key, on objects that all have the same many fields
const mark = Symbol('mark');
function tag(o, v) { o[mark] = v; }
const make = new Function('i', 'const o = {};' + names.map((_, i) => i < 40 ? `o.f${i} = i + ${i};` : '').join('') + 'return o;');
const all = [];
for (let i = 0; i < 3000; i++) { const o = make(i); tag(o, i); all.push(o); }
for (const o of all) sum += o[mark] + o.f39 + Object.keys(o).length;
console.log(sum);
