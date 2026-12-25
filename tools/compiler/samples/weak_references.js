// Registries, tokens and weak collections of all ages, linked to each other while collections run. What was collected depends on the engine, so only
// what must never happen is counted.
let seed = 7;
const random = n => (seed = (seed * 48271) % 2147483647) % n;
const alive = new Map(), called = new Set(), registries = [], refs = [], map = new WeakMap(), set = new WeakSet();
let wrong = 0, next = 0;
function make() {
  const own = registries.length;
  registries.push(new FinalizationRegistry(h => {
    if (alive.has(h) || called.has(h) || h % 1000 !== own % 1000) wrong++;
    called.add(h);
  }));
}
for (let i = 0; i < 8; i++) make();
function add() {
  const r = random(registries.length), id = next++ * 1000 + r % 1000, target = { id }, token = random(3) ? target : {};
  registries[r].register(target, id, random(4) ? token : undefined);
  map.set(target, { id }); set.add(target);
  if (random(5) === 0) refs.push([id, new WeakRef(target)]);
  if (random(3) === 0) alive.set(id, target);
  if (random(9) === 0) registries[r].unregister(token);
}
function drop() {
  for (const [id, target] of alive) {
    if (target.id !== id || map.get(target).id !== id || !set.has(target)) wrong++;
    if (random(4) === 0) alive.delete(id);
  }
}
let waste;
async function main() {
  for (let i = 0; i < 60; i++) {
    for (let j = 0; j < 60; j++) { add(); waste = [waste && j, { j }, [i, j]]; }
    if (i % 3 === 0) drop();
    if (i % 10 === 0) make();
    for (const [id, ref] of refs) { const t = ref.deref(); if (t ? t.id !== id : alive.has(id)) wrong++; }
    await new Promise(done => setTimeout(done, 0));
  }
  console.log('wrong:', wrong, 'made:', next, 'registries:', registries.length);
}
main();
