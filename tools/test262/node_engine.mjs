// Stands in for d8 when tools/test262.mjs is checked with Node: takes the same command line and prints the same marks.
//   node --experimental-vm-modules --expose-gc node_engine.mjs [FLAGS] [--compile-only] SCRIPT... [--module FILE]
// host.js and its companions are written for d8's shell, so the files of that name are replaced by what is here. Flags that d8 takes and Node
// knows are given to V8 as they come.
import fs from 'node:fs';
import path from 'node:path';
import v8 from 'node:v8';
import vm from 'node:vm';
import { Worker, receiveMessageOnPort } from 'node:worker_threads';

const { exit } = process;
const write = (text) => fs.writeSync(1, `${text}\n`);
const collect = globalThis.gc;
const files = [];
let compileOnly = false, module, ignoreRejections = false;
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--compile-only') compileOnly = true;
  else if (a === '--module') module = argv[++i];
  else if (a === '--ignore-unhandled-promises') ignoreRejections = true;
  else if (a === '--allow-natives-syntax' || a === '--no-arguments' || a.startsWith('--expose-gc')) continue;
  else if (a.startsWith('--')) v8.setFlagsFromString(a);
  else files.push(a);
}

function report(e, file) {
  let name;
  try { name = e !== null && typeof e === 'object' && typeof e.constructor === 'function' ? e.constructor.name : typeof e; } catch { name = 'unknown'; }
  if (!compileOnly) write(`Test262:Uncaught:${name}`);
  let shown;
  try { shown = String(e); } catch { shown = name; }
  write(`${file}:1: ${shown}`);
  exit(1);
}
process.on('uncaughtException', (e) => report(e, 'uncaught'));
process.on('unhandledRejection', (e) => { if (!ignoreRejections) report(e, 'rejection'); });

// ---- modules

const modules = new Map();
const key = (file, type) => `${type} ${file}`;
/** Compiles a module of the realm `context`; undefined is the main realm. */
function moduleOf(file, attributes, context) {
  const type = attributes?.type ?? 'js';
  const k = key(file, type);
  if (modules.has(k)) return modules.get(k);
  let m;
  if (type === 'json') {
    const value = JSON.parse(fs.readFileSync(file, 'utf8'));
    m = new vm.SyntheticModule(['default'], function () { this.setExport('default', value); }, { identifier: file, context });
  } else if (type === 'text') {
    const value = fs.readFileSync(file, 'utf8');
    m = new vm.SyntheticModule(['default'], function () { this.setExport('default', value); }, { identifier: file, context });
  } else if (type === 'js') {
    try {
      m = new vm.SourceTextModule(fs.readFileSync(file, 'utf8'), { identifier: file, context, importModuleDynamically: importFrom(file, context), initializeImportMeta() {} });
    } catch (e) {
      failures.set(e, file);
      throw e;
    }
  } else throw new TypeError(`unknown module type ${type}`);
  modules.set(k, m);
  return m;
}
/** Which file an early error is in */
const failures = new Map();
const resolve = (specifier, from) => path.resolve(path.dirname(from), specifier);
const link = (m, context) => (m.status === 'unlinked' ? m.link((specifier, referrer, { attributes }) => moduleOf(resolve(specifier, referrer.identifier), attributes, context)) : undefined);
function importFrom(file, context) {
  return async (specifier, _referrer, attributes) => {
    const m = moduleOf(resolve(specifier, file), attributes, context);
    await link(m, context);
    await m.evaluate();
    return m;
  };
}

// ---- $262

const define = (object, name, value) => Object.defineProperty(object, name, { value, writable: true, enumerable: false, configurable: true });
const undetectable = () => { v8.setFlagsFromString('--allow-natives-syntax'); const f = vm.runInThisContext('%GetUndetectable()'); v8.setFlagsFromString('--no-allow-natives-syntax'); return f; };

function hostOf(global, context) {
  const run = (source, filename) => {
    const options = { filename, importModuleDynamically: importFrom(files.at(-1) ?? module, context) };
    return context ? new vm.Script(source, options).runInContext(context) : new vm.Script(source, options).runInThisContext();
  };
  const $262 = {
    global,
    createRealm() {
      const other = vm.createContext(vm.constants.DONT_CONTEXTIFY);
      return hostOf(vm.runInContext('globalThis', other), other);
    },
    evalScript: (source) => run(String(source), '(evalScript)'),
    gc() { collect(); },
    detachArrayBuffer(buffer) { structuredClone(buffer, { transfer: [buffer] }); },
  };
  if (argv.includes('--allow-natives-syntax')) $262.IsHTMLDDA = undetectable();
  define(global, '$262', $262);
  define(global, 'print', (text) => { write(String(text)); });
  return $262;
}

function agentOf() {
  const state = new Int32Array(new SharedArrayBuffer(256));
  const workers = [], reports = [];
  const source = `
    const { parentPort, workerData: { state, index, script } } = require('node:worker_threads');
    const broadcasts = [];
    let receiver = null;
    function deliver() {
      if (receiver === null || broadcasts.length === 0) return;
      const f = receiver;
      receiver = null;
      f(...broadcasts.shift());
    }
    parentPort.on('message', (m) => { broadcasts.push([m.sab, m.id]); Atomics.add(state, 2, 1); setImmediate(deliver); });
    globalThis.$262 = { agent: {
      receiveBroadcast(f) { receiver = f; deliver(); },
      report(message) { parentPort.postMessage(String(message)); },
      sleep(ms) { Atomics.wait(state, 0, 0, ms); },
      leaving() {},
      monotonicNow: () => performance.now(),
    } };
    Atomics.add(state, 1, 1);
    require('node:vm').runInThisContext(script);`;
  return {
    start(script) {
      const w = new Worker(source, { eval: true, workerData: { state, index: workers.length, script: String(script) } });
      w.unref();
      workers.push(w);
      while (Atomics.load(state, 1) !== workers.length) {}
    },
    broadcast(sab, id) {
      Atomics.store(state, 2, 0);
      for (const w of workers) w.postMessage({ sab, id });
      while (Atomics.load(state, 2) !== workers.length) {}
    },
    getReport() {
      for (const w of workers) {
        for (let m; (m = receiveMessageOnPort(portOf(w))); ) reports.push(m.message);
      }
      return reports.length > 0 ? reports.shift() : null;
    },
    sleep(ms) { Atomics.wait(state, 0, 0, ms); },
    monotonicNow: () => performance.now(),
  };
}
/** The port on which a worker's messages arrive, to read it without the event loop */
const portOf = (w) => w[Object.getOwnPropertySymbols(w).find((s) => String(s) === 'Symbol(kPublicPort)')];

// ---- main

const isHost = (f) => path.dirname(f) === path.dirname(new URL(import.meta.url).pathname);
let current = '';
try {
  if (!compileOnly) {
    const $262 = hostOf(globalThis, undefined);
    if (files.some((f) => path.basename(f) === 'host_agent.js')) $262.agent = agentOf();
    // Node's own globals would be in the way of tests that declare them.
    for (const name of ['process', 'global', 'Buffer', 'require', 'module', 'exports', 'navigator', 'name', 'crypto']) delete globalThis[name];
  }
  const scripts = files.filter((f) => !isHost(f));
  for (const f of scripts) {
    current = f;
    const script = new vm.Script(fs.readFileSync(f, 'utf8'), { filename: f, importModuleDynamically: importFrom(f, undefined) });
    if (!compileOnly) script.runInThisContext();
  }
  if (module !== undefined) {
    current = module;
    let m;
    try { m = moduleOf(path.resolve(module), undefined, undefined); } catch (e) { report(e, module); }
    if (compileOnly) {
      // d8 loads the whole graph before it stops.
      const load = (file, at) => {
        for (const r of at.moduleRequests ?? []) {
          const f = resolve(r.specifier, file);
          if (modules.has(key(f, r.attributes?.type ?? 'js'))) continue;
          load(f, moduleOf(f, r.attributes, undefined));
        }
      };
      try { load(path.resolve(module), m); } catch (e) { report(e, failures.get(e) ?? 'graph'); }
    } else {
      await link(m, undefined);
      await m.evaluate();
    }
  }
  if (compileOnly) exit(0);
} catch (e) {
  report(e, current);
}
