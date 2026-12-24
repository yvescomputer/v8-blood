/*---
description: The harness and the host's functions are there, in this order.
includes: [extra.js]
---*/
assert.sameValue(fromInclude, 'function');
assert.sameValue($262.global, this);
for (const name of ['print', '$262']) {
  const d = Object.getOwnPropertyDescriptor(this, name);
  assert(d.writable && d.configurable && !d.enumerable, name);
}
