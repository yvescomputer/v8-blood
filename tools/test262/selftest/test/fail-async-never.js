/*---
description: $DONE is never called.
flags: [async]
---*/
new Promise(() => {}).then($DONE, $DONE);
