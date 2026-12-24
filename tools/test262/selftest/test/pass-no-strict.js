/*---
description: noStrict runs once, without the directive; the flags are a block list here.
flags:
  - noStrict
---*/
assert.sameValue((function () { return this; })(), this);
