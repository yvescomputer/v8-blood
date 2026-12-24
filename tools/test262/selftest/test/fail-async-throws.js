/*---
description: Success does not make up for an uncaught exception.
flags: [async]
---*/
$DONE();
throw new Test262Error('after');
