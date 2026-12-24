/*---
description: An agent gets a broadcast, reports, and wakes the main agent up.
---*/
$262.agent.start(`
  $262.agent.receiveBroadcast(function (sab, id) {
    const a = new Int32Array(sab);
    $262.agent.report('got ' + id + ' ' + a[1]);
    while (Atomics.notify(a, 0) === 0) $262.agent.sleep(1);
    $262.agent.leaving();
  });
`);
const a = new Int32Array(new SharedArrayBuffer(8));
a[1] = 7;
$262.agent.broadcast(a.buffer, 5);
assert.sameValue(Atomics.wait(a, 0, 0), 'ok');
let report;
while ((report = $262.agent.getReport()) === null) $262.agent.sleep(1);
assert.sameValue(report, 'got 5 7');
assert.sameValue($262.agent.getReport(), null);
