/*---
description: A script imports its neighbours in both modes.
flags: [async]
---*/
import('./value_FIXTURE.js').then((ns) => assert.sameValue(ns.default, 42)).then($DONE, $DONE);
