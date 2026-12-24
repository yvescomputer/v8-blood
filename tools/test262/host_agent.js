// $262.agent over d8's Worker, after V8's test/test262/harness-agent.js. Only for tests that mention $262.agent or include atomicsHelper.js.
$262.agent = (function () {
  const SLEEP = 0, STARTED = 1, RECEIVED = 2, REPORTS = 3;
  const workers = [];
  const reports = [];
  const state = new Int32Array(new SharedArrayBuffer(256));
  const { Worker, performance } = globalThis;

  const agentHost = `
    var $262 = (function () {
      let state, index, receiver = null;
      const broadcasts = [];
      function deliver() {
        if (receiver === null || broadcasts.length === 0) return;
        const f = receiver;
        receiver = null;
        f(...broadcasts.shift());
      }
      onmessage = function ({ data: m }) {
        if (m.kind === 'start') {
          ({ state, index } = m);
          Atomics.add(state, ${STARTED}, 1);
          Atomics.notify(state, ${STARTED});
          (0, eval)(m.script);
        } else {
          Atomics.add(state, ${RECEIVED}, 1);
          broadcasts.push([m.sab, m.id]);
          deliver();
        }
      };
      const { postMessage, performance } = globalThis;
      return { agent: {
        receiveBroadcast(f) { receiver = f; deliver(); },
        report(message) { postMessage(String(message)); Atomics.add(state, ${REPORTS} + index, 1); },
        sleep(ms) { Atomics.wait(state, ${SLEEP}, 0, ms); },
        leaving() {},
        monotonicNow() { return performance.now(); },
      } };
    })();`;

  return {
    start(script) {
      const w = new Worker(agentHost, { type: 'string' });
      w.postMessage({ kind: 'start', state, index: workers.length, script: String(script) });
      workers.push(w);
      while (Atomics.load(state, STARTED) !== workers.length) Atomics.wait(state, STARTED, workers.length - 1, 10);
    },
    broadcast(sab, id) {
      if (!(sab instanceof SharedArrayBuffer)) throw new TypeError('sab must be a SharedArrayBuffer.');
      Atomics.store(state, RECEIVED, 0);
      for (const w of workers) w.postMessage({ kind: 'broadcast', sab, id: typeof id === 'bigint' ? id : id | 0 });
      while (Atomics.load(state, RECEIVED) !== workers.length) {}
    },
    getReport() {
      for (let i = 0; i < workers.length; i++) {
        while (Atomics.load(state, REPORTS + i) > 0) {
          reports.push(workers[i].getMessage());
          Atomics.sub(state, REPORTS + i, 1);
        }
      }
      return reports.length > 0 ? reports.shift() : null;
    },
    sleep(ms) { Atomics.wait(state, SLEEP, 0, ms); },
    monotonicNow() { return performance.now(); },
  };
})();
