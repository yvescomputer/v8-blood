/*---
description: raw runs once, without the harness, but with the host's functions.
flags: [raw]
---*/
if (typeof assert !== 'undefined' || typeof print !== 'function' || typeof $262 !== 'object') throw new Error('wrong');
if ((function () { return this; })() === undefined) throw new Error('strict');
