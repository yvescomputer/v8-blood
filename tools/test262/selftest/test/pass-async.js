/*---
description: An asynchronous test that finishes.
flags: [async]
---*/
Promise.resolve().then(() => $DONE(), $DONE);
