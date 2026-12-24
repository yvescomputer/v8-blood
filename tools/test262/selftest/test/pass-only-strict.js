/*---
description: onlyStrict runs once, with the directive.
flags: [onlyStrict]
---*/
assert.sameValue((function () { return this; })(), undefined);
