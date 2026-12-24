/*---
description: Fails in strict mode only, so the test fails.
flags: [onlyStrict]
---*/
assert.sameValue((function () { return this; })(), this);
