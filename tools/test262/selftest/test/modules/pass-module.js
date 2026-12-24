/*---
description: A module runs once, with its neighbours and the harness.
flags: [module, async]
---*/
import value from './value_FIXTURE.js';
import data from './data_FIXTURE.json' with { type: 'json' };
assert.sameValue(this, undefined);
assert.sameValue(value, 42);
assert.sameValue(data.a, 1);
import('./value_FIXTURE.js').then((ns) => assert.sameValue(ns.default, 42)).then($DONE, $DONE);
