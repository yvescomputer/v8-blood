/*---
description: Fails in sloppy mode only.
flags: [noStrict]
---*/
assert.sameValue((function () { return this; })(), undefined);
