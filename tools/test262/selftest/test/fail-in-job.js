/*---
description: An exception in a later task is uncaught.
---*/
setTimeout(() => { throw new Test262Error('late'); }, 0);
