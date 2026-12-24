/*---
description: A failure after success is still a failure.
flags: [async]
---*/
$DONE();
$DONE(new TypeError('no'));
