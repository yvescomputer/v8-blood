// Class hierarchies, accessors, private fields, closures, exceptions
class Shape { #id; static count = 0; constructor(id) { this.#id = id; Shape.count++; } get id() { return this.#id; } area() { return 0; } describe() { return `${this.constructor.name}#${this.id}:${this.area().toFixed(2)}`; } }
class Circle extends Shape { constructor(id, r) { super(id); this.r = r; } area() { return Math.PI * this.r * this.r; } }
class Rect extends Shape { constructor(id, w, h) { super(id); this.w = w; this.h = h; } area() { return this.w * this.h; } }
class Square extends Rect { constructor(id, s) { super(id, s, s); } describe() { return 'square ' + super.describe(); } }
class Account { constructor(owner) { this.owner = owner; this.balance = 0; this.log = []; } post(n) { if (this.balance + n < 0) throw new RangeError('overdrawn'); this.balance += n; this.log.push(n); return this; } }
let text = 0;
for (let round = 0; round < 60; round++) {
  const shapes = [];
  for (let i = 0; i < 300; i++) shapes.push(i % 3 == 0 ? new Circle(i, i / 7) : i % 3 == 1 ? new Rect(i, i, 2) : new Square(i, i % 9));
  let total = 0;
  for (const s of shapes) { total += s.area(); if (s instanceof Rect) total -= 1; if (s instanceof Circle) total += 0.5; }
  for (let i = 0; i < 40; i++) text += shapes[i].describe().length;
  const accounts = new Map();
  for (let i = 0; i < 400; i++) {
    const name = 'user' + (i % 17);
    let a = accounts.get(name);
    if (!a) accounts.set(name, a = new Account(name));
    try { a.post((i * 7919) % 101 - 50); } catch (e) { if (!(e instanceof RangeError)) throw e; text++; } finally { text ^= i; }
  }
  text += [...accounts.values()].reduce((n, a) => n + a.balance, 0) + (total | 0);
}
function counter() { let n = 0; return { up: (k = 1) => (n += k), get value() { return n; } }; }
const c = counter();
for (let i = 0; i < 60000; i++) { c.up(i & 3); if (c.value > 1e6) break; }
print(text, c.value, Shape.count);
