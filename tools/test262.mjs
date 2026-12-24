#!/usr/bin/env node
// Runs test262 the way its INTERPRETING.md says, one process of the engine for each run.
//
//   node tools/test262.mjs [options] [FILTER...]
//
// A FILTER is a path below test262/test (a file or a folder), or a pattern with *. Without one, everything.
//   --engine PROGRAM   d8 (default out/d8, from python3 tools/build/release.py -o out/d8), or `node` to check the runner against a real V8
//   --shard I/N        the I-th (from 1) of N parts
//   -j N               processes (default 8)
//   --timeout SECONDS  per run (default 60)
//   --flags "..."      more flags for d8, e.g. "--gc-interval=50 --verify-heap"
//   --out FILE         results as JSON (default out/test262.json)
//   --intl             also run the ECMA-402 folders, which INTERPRETING.md wants skipped for an engine without Intl
//   -v                 how each test failed
//   --selftest         runs tools/test262/selftest, whose tests must pass, fail, crash or time out as their names say
//
// Outcomes of a run: pass, fail, crash (a signal, a trap or an unimplemented path), timeout. Skipped tests are listed with the reason and never
// count as passed. A test passes if all its runs do.
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.dirname(HERE);
const HOST = path.join(HERE, 'test262');
const REFS = path.join(os.homedir(), 'Projects/v8-blood-refs');
const SUITE = process.env.TEST262 || path.join(REFS, 'test262');
const V8 = process.env.V8 || path.join(REFS, 'v8');

// FEATURE_FLAGS of V8's test/test262/testcfg.py. The natives and gc of its table are in needsNatives and in every command.
const FEATURE_FLAGS = {
  'FinalizationRegistry': '--harmony-weak-refs-with-cleanup-some',
  'WeakRef': '--harmony-weak-refs-with-cleanup-some',
  'import-assertions': '--harmony-import-assertions',
  'Temporal': '--harmony-temporal',
  'array-find-from-last': '--harmony-array-find-last',
  'ShadowRealm': '--harmony-shadow-realm',
  'String.prototype.isWellFormed': '--harmony-string-is-well-formed',
  'String.prototype.toWellFormed': '--harmony-string-is-well-formed',
  'json-parse-with-source': '--harmony-json-parse-with-source',
  'iterator-sequencing': '--js-iterator-sequencing',
  'iterator-helpers': '--harmony-iterator-helpers',
  'set-methods': '--harmony-set-methods',
  'import-attributes': '--harmony-import-attributes',
  'regexp-modifiers': '--js-regexp-modifiers',
  'decorators': '--js-decorators',
  'source-phase-imports': '--js-source-phase-imports',
  'nonextensible-applies-to-private': '--js-nonextensible-applies-to-private',
  'immutable-arraybuffer': '--js-immutable-arraybuffer',
  'import-defer': '--js-defer-import-eval',
  'Iterator.prototype.join': '--js-iterator-join',
  'joint-iteration': '--js-joint-iteration',
  'import-text': '--js-import-text',
  'import-bytes': '--js-import-bytes',
  'iterator-includes': '--js-iterator-includes',
  'iterator-chunking': '--js-iterator-chunking',
  'await-dictionary': '--js-await-dictionary',
};

function parseArguments(argv) {
  const o = { engine: path.join(REPO, 'out/d8'), shard: [1, 1], jobs: 8, timeout: 60, flags: [], out: path.join(REPO, 'out/test262.json'), intl: false, verbose: false, selftest: false, filters: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const value = () => { if (++i >= argv.length) throw new Error(`${a} needs a value`); return argv[i]; };
    if (a === '--engine') o.engine = value();
    else if (a === '--shard') {
      o.shard = value().split('/').map(Number);
      if (!(o.shard.length === 2 && o.shard[0] >= 1 && o.shard[0] <= o.shard[1])) throw new Error('--shard I/N, with I from 1 to N');
    } else if (a === '-j') o.jobs = Number(value());
    else if (a === '--timeout') o.timeout = Number(value());
    else if (a === '--flags') o.flags = value().split(/\s+/).filter(Boolean);
    else if (a === '--out') o.out = path.resolve(value());
    else if (a === '--intl') o.intl = true;
    else if (a === '-v') o.verbose = true;
    else if (a === '--selftest') o.selftest = true;
    else if (a.startsWith('-')) throw new Error(`unknown option ${a}`);
    else o.filters.push(a.replace(/^\.?\/?test\//, '').replace(/\/$/, ''));
  }
  if (o.engine !== 'node') o.engine = path.resolve(o.engine);
  return o;
}

// ---- tests

/** The YAML subset of test262's frontmatter: scalars, flow and block lists, and the block mapping `negative`. */
export function parseFrontmatter(text, name) {
  const m = /\/\*---([\s\S]*?)---\*\//.exec(text);
  if (!m) throw new Error(`${name} has no frontmatter`);
  const lines = m[1].split(/\r\n|\r|\n/);
  const strip = (s) => s.replace(/\s+#.*$/, '').trim().replace(/^(['"])(.*)\1$/, '$2');
  const record = {};
  for (let i = 0; i < lines.length; i++) {
    const top = /^(\s*)(\w+)\s*:(.*)$/.exec(lines[i]);
    if (!top) continue;
    const indent = top[1].length;
    const key = top[2];
    let rest = top[3].trim();
    const block = [];
    while (i + 1 < lines.length && (lines[i + 1].trim() === '' || /^\s*/.exec(lines[i + 1])[0].length > indent || (rest === '' && /^\s*- /.test(lines[i + 1])))) block.push(lines[++i]);
    if (key === 'flags' || key === 'features' || key === 'includes' || key === 'locale') {
      if (rest.startsWith('[')) {
        const whole = [rest, ...block].map((l) => l.replace(/\s+#.*$/, '')).join(' ');
        const list = /^\[([^\]]*)\]\s*$/.exec(whole.trim());
        if (!list) throw new Error(`${name}: cannot read ${key}`);
        record[key] = list[1].split(',').map(strip).filter(Boolean);
      } else {
        const items = block.filter((l) => l.trim() !== '' && !l.trim().startsWith('#'));
        if (rest !== '' || items.some((l) => !/^\s*-\s+\S/.test(l))) throw new Error(`${name}: cannot read ${key}`);
        record[key] = items.map((l) => strip(l.trim().slice(1)));
      }
    } else if (key === 'negative') {
      const negative = {};
      for (const l of block) {
        const e = /^\s*(\w+)\s*:\s*(\S+)\s*$/.exec(l);
        if (e) negative[e[1]] = strip(e[2]);
        else if (l.trim() !== '') throw new Error(`${name}: cannot read negative`);
      }
      if (!['parse', 'resolution', 'runtime'].includes(negative.phase) || !negative.type) throw new Error(`${name}: negative without a phase or a type`);
      record.negative = negative;
    }
  }
  return { flags: record.flags || [], features: record.features || [], includes: record.includes || [], negative: record.negative };
}

function* walk(root, below) {
  const full = path.join(root, below);
  for (const e of fs.readdirSync(full, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
    const p = below ? `${below}/${e.name}` : e.name;
    if (e.isDirectory()) yield* walk(root, p);
    else yield p;
  }
}

function matcher(filters) {
  if (filters.length === 0) return () => true;
  const tests = filters.map((f) => {
    if (f.includes('*')) {
      const r = new RegExp(`^${f.split('*').map((s) => s.replace(/[\\^$.|?+()[\]{}]/g, '\\$&')).join('.*')}(\\.js)?$`);
      return (n) => r.test(n);
    }
    return (n) => n === f || n === `${f}.js` || n.startsWith(`${f}/`);
  });
  return (n) => tests.some((t) => t(n));
}

/** What the engine cannot be asked, with the reason; undefined for a test to run. */
function skipReason(o, name, record) {
  if (!o.intl && /^(staging\/)?intl402\//.test(name)) return 'ECMA-402 folder; the engine has no Intl';
  if (o.engine === 'node' && record.flags.includes('CanBlockIsFalse')) return "[[CanBlock]] cannot be false on Node's main thread";
  return undefined;
}

/** Whether a mode inserts the directive. Raw tests and modules run once, unchanged. */
function modesOf(name, flags) {
  if (flags.includes('module')) return ['module'];
  if (flags.includes('raw')) return ['raw'];
  if (flags.includes('onlyStrict') && flags.includes('noStrict')) throw new Error(`${name}: onlyStrict and noStrict`);
  if (flags.includes('onlyStrict')) return ['strict'];
  if (flags.includes('noStrict')) return ['sloppy'];
  return ['sloppy', 'strict'];
}

// ---- running

const DIRECTIVE = Buffer.from('"use strict";\n');
const includesText = new Map();
function harnessText(suite, file) {
  const key = path.join(suite, 'harness', file);
  if (!includesText.has(key)) includesText.set(key, fs.readFileSync(key, 'utf8'));
  return includesText.get(key);
}

/** The strict copy of a test, in a tree with the folder's other files, so that the test finds its modules. */
function strictCopy(overlay, suite, name, bytes, linked) {
  const folder = path.dirname(name);
  const target = path.join(overlay, folder);
  if (!linked.has(folder)) {
    linked.add(folder);
    fs.mkdirSync(target, { recursive: true });
    for (const e of fs.readdirSync(path.join(suite, 'test', folder), { withFileTypes: true })) {
      if (e.isFile() && (e.name.includes('_FIXTURE') || !e.name.endsWith('.js'))) fs.copyFileSync(path.join(suite, 'test', folder, e.name), path.join(target, e.name));
    }
  }
  const file = path.join(overlay, name);
  fs.writeFileSync(file, Buffer.concat([DIRECTIVE, bytes]));
  return file;
}

function engineCommand(o) {
  if (o.engine !== 'node') return [o.engine, []];
  return [process.execPath, ['--experimental-vm-modules', '--no-warnings', '--expose-gc', '--js-defer-import-eval', '--js-source-phase-imports', path.join(HOST, 'node_engine.mjs')]];
}

function execute(o, args) {
  const [program, before] = engineCommand(o);
  return new Promise((done) => {
    const started = process.hrtime.bigint();
    const child = spawn(program, [...before, ...args], { stdio: ['ignore', 'pipe', 'pipe'], cwd: o.cwd });
    let out = '', err = '', late = false, size = 0;
    const take = (add) => (d) => { size += d.length; if (size < 4 << 20) add(d); };
    child.stdout.setEncoding('utf8').on('data', take((d) => { out += d; }));
    child.stderr.setEncoding('utf8').on('data', take((d) => { err += d; }));
    const timer = setTimeout(() => { late = true; child.kill('SIGKILL'); }, o.timeout * 1000);
    child.on('error', (e) => { clearTimeout(timer); done({ out, err: `${err}${e}`, code: -1, signal: 'spawn', late, ms: 0 }); });
    child.on('close', (code, signal) => { clearTimeout(timer); done({ out, err, code, signal, late, ms: Number((process.hrtime.bigint() - started) / 1000000n) }); });
  });
}

/** Whether the process did not come to an end of its own: d8 ends with 0 or 1. */
const crashed = (r) => r.signal !== null || (r.code !== 0 && r.code !== 1);
const crashText = (r) => {
  const lines = r.err.split('\n').concat(r.out.split('\n').slice(-3)).map((l) => l.trim()).filter(Boolean);
  return `${r.signal ?? `exit ${r.code}`}: ${(lines.find((l) => /unimplemented|check failed|fatal/i.test(l)) ?? lines.slice(0, 2).join(' | ')).slice(0, 300)}`;
};
const FAILURE = 'Test262:AsyncTestFailure:', COMPLETE = 'Test262:AsyncTestComplete', UNCAUGHT = 'Test262:Uncaught:';

/** The outcome of one run: { status, detail, ms }. */
async function runTest(o, t, mode) {
  const { name, record } = t;
  const isModule = mode === 'module';
  const file = mode === 'strict' ? strictCopy(o.overlay, o.suite, name, t.bytes, o.linked) : path.join(o.suite, 'test', name);
  const flags = [...new Set(record.features.flatMap((f) => (Object.hasOwn(FEATURE_FLAGS, f) ? [FEATURE_FLAGS[f]] : [])))];
  if (record.flags.includes('CanBlockIsFalse')) flags.push('--no-can-block');
  const mentions = (r) => r.test(t.text) || record.includes.some((i) => r.test(harnessText(o.suite, i)));
  const natives = mentions(/detachArrayBuffer|IsHTMLDDA|AbstractModuleSource/);
  if (natives) flags.push('--allow-natives-syntax');
  // raw keeps the harness away, not the host's functions.
  const host = [path.join(HOST, 'host.js')];
  if (natives) host.push(path.join(HOST, 'host_natives.js'));
  if (mentions(/\$262\.agent/)) host.push(path.join(HOST, 'host_agent.js'));
  const harness = record.flags.includes('raw') ? [] : ['assert.js', 'sta.js', ...(record.flags.includes('async') ? ['doneprintHandle.js'] : []), ...record.includes].map((h) => path.join(o.suite, 'harness', h));
  const common = ['--ignore-unhandled-promises', '--no-arguments', '--expose-gc-as=v8GC', ...flags, ...o.flags];
  const test = isModule ? ['--module', file] : [file];

  // Does the test compile on its own? Only the phase of a negative test asks for this.
  let phase = 'runtime', ms = 0;
  if (record.negative) {
    const r = await execute(o, [...common, '--compile-only', ...test]);
    ms += r.ms;
    if (r.late) return { status: 'timeout', detail: 'while compiling', ms };
    if (crashed(r)) return { status: 'crash', detail: `while compiling, ${crashText(r)}`, ms };
    if (r.code === 1) {
      const where = /^(.*?):(\d+): ([\w$]+)/m.exec(r.out);
      phase = where && where[1] === file ? 'parse' : 'resolution';
    }
  }

  const r = await execute(o, [...common, ...host, ...harness, ...test]);
  ms += r.ms;
  if (r.late) return { status: 'timeout', detail: r.out.slice(0, 200), ms };
  if (crashed(r)) return { status: 'crash', detail: crashText(r), ms };
  const lines = r.out.split('\n');
  const uncaught = lines.find((l) => l.startsWith(UNCAUGHT))?.slice(UNCAUGHT.length);
  const shown = lines.filter((l) => l.trim() !== '' && !l.startsWith(UNCAUGHT)).slice(0, 2).join(' | ').replaceAll(`${o.suite}/test/`, '').replaceAll(`${o.overlay}/`, '').slice(0, 400);
  const fail = (detail) => ({ status: 'fail', detail, ms });
  if (record.negative) {
    const { type, phase: wanted } = record.negative;
    if (uncaught === undefined) return fail(`expected ${type} (${wanted}), but nothing was thrown${r.code === 1 ? `: ${shown}` : ''}`);
    // What is wrong with a module's requests or exports shows after it compiled and before it runs: then $DONOTEVALUATE has not thrown.
    if (phase === 'runtime' && isModule && wanted === 'resolution' && uncaught === type) phase = 'resolution';
    if (uncaught !== type) return fail(`expected ${type}, got ${uncaught}: ${shown}`);
    if (phase !== wanted) return fail(`${type} in phase ${phase} instead of ${wanted}: ${shown}`);
    return { status: 'pass', ms };
  }
  if (uncaught !== undefined) return fail(shown || uncaught);
  if (r.code !== 0) return fail(`exit ${r.code}: ${shown} ${r.err.slice(0, 200)}`);
  if (record.flags.includes('async')) {
    const failure = lines.find((l) => l.startsWith(FAILURE));
    if (failure) return fail(failure);
    if (!lines.includes(COMPLETE)) return fail('$DONE was not called');
  }
  return { status: 'pass', ms };
}

async function pool(items, jobs, work) {
  let next = 0;
  await Promise.all(Array.from({ length: jobs }, async () => { while (next < items.length) await work(items[next++]); }));
}

/** What V8's own status file expects: { name: ["FAIL"] }. Empty without the checkout. */
function v8Expectations() {
  try { return JSON.parse(execFileSync('python3', [path.join(HOST, 'v8_status.py'), V8], { encoding: 'utf8', maxBuffer: 1 << 28 })); } catch (e) {
    console.error(`no expectations of V8: ${e.message.split('\n')[0]}`);
    return { exact: {}, prefix: {} };
  }
}
function expectationOf(status, name) {
  const n = name.replace(/\.js$/, '');
  const r = new Set(status.exact[n] || []);
  for (const [p, o] of Object.entries(status.prefix)) if (n.startsWith(p)) for (const x of o) r.add(x);
  return [...r].filter((x) => x === 'FAIL' || x === 'SKIP').sort().join('+');
}

/** Folders of the tables: built-ins/Array, language/expressions, annexB/built-ins. */
const groupOf = (name) => name.split('/').slice(0, 2).join('/').replace(/\.js$/, '');
const topOf = (name) => name.split('/')[0];
const KINDS = ['pass', 'fail', 'crash', 'timeout', 'skipped'];
const RANK = { crash: 3, timeout: 2, fail: 1, pass: 0 };

function tally(results) {
  const empty = () => ({ tests: { pass: 0, fail: 0, crash: 0, timeout: 0, skipped: 0 }, runs: { pass: 0, fail: 0, crash: 0, timeout: 0 } });
  const total = empty(), top = {}, group = {};
  for (const t of results) {
    for (const c of [total, (top[topOf(t.name)] ??= empty()), (group[groupOf(t.name)] ??= empty())]) {
      c.tests[t.status]++;
      for (const r of t.runs) c.runs[r.status]++;
    }
  }
  return { total, top, group };
}
function table(rows) {
  const head = ['', ...KINDS, 'runs passed'];
  const body = Object.entries(rows).map(([k, c]) => [k, ...KINDS.map((x) => String(c.tests[x])), `${c.runs.pass}/${c.runs.pass + c.runs.fail + c.runs.crash + c.runs.timeout}`]);
  const width = head.map((h, i) => Math.max(h.length, ...body.map((r) => r[i].length)));
  return [head, ...body].map((r) => r.map((x, i) => (i === 0 ? x.padEnd(width[i]) : x.padStart(width[i]))).join('  ')).join('\n');
}

function load(o, name) {
  const bytes = fs.readFileSync(path.join(o.suite, 'test', name));
  const text = bytes.toString('utf8');
  return { name, bytes, text, record: parseFrontmatter(text, name) };
}

async function runAll(o, names) {
  // The suite asks for no particular time zone. A fixed one makes the runs of two machines comparable.
  process.env.TZ ??= 'America/Los_Angeles';
  // An engine reserves a big address range, and a core file of it takes seconds.
  try { execFileSync('prlimit', ['--core=0', `--pid=${process.pid}`]); } catch {}
  o.overlay = fs.mkdtempSync(path.join(process.env.TEST262_TMP || os.tmpdir(), 'test262-strict-'));
  o.linked = new Set();
  const results = names.map((name) => ({ name, status: 'pass', runs: [] }));
  let finished = 0;
  const progress = process.stderr.isTTY ? setInterval(() => process.stderr.write(`\r${finished}/${results.length} `), 500) : undefined;
  try {
    await pool(results, o.jobs, async (t) => {
      const loaded = load(o, t.name);
      const reason = skipReason(o, t.name, loaded.record);
      if (reason) Object.assign(t, { status: 'skipped', reason });
      else {
        for (const mode of modesOf(t.name, loaded.record.flags)) {
          const r = await runTest(o, loaded, mode);
          t.runs.push({ mode, ...r });
          if (RANK[r.status] > RANK[t.status]) t.status = r.status;
          if (mode === 'strict') fs.rmSync(path.join(o.overlay, t.name), { force: true });
        }
      }
      finished++;
    });
  } finally {
    clearInterval(progress);
    fs.rmSync(o.overlay, { recursive: true, force: true });
  }
  return results;
}

/** Tests whose names say what the runner has to answer: pass-*, fail-*, crash-*, timeout-*, skip-*. */
async function selftest(o) {
  o.suite = path.join(HOST, 'selftest');
  o.timeout = Math.min(o.timeout, 5);
  const names = [...walk(path.join(o.suite, 'test'), '')].filter((n) => n.endsWith('.js') && !n.includes('_FIXTURE'));
  const results = await runAll(o, names);
  let bad = 0;
  for (const t of results) {
    const wanted = path.basename(t.name).split('-')[0].replace('skip', 'skipped');
    // A program cannot be made to crash in the same way everywhere, so only d8 has a native for it.
    if (o.engine === 'node' && wanted === 'crash') continue;
    const every = wanted === 'pass' || wanted === 'skipped' || t.runs.every((r) => r.status === wanted);
    if (t.status === wanted && every) continue;
    bad++;
    console.log(`${t.name}: ${t.status}, not ${wanted}\n    ${t.runs.map((r) => `${r.mode}: ${r.status} ${r.detail ?? ''}`).join('\n    ')}`);
  }
  console.log(`${results.length - bad} of ${results.length} answers of the runner are right`);
  return bad === 0 ? 0 : 1;
}

async function main() {
  const o = parseArguments(process.argv.slice(2));
  o.suite = SUITE;
  o.cwd = REPO;
  if (o.engine !== 'node') fs.accessSync(o.engine, fs.constants.X_OK);
  if (o.selftest) return selftest(o);
  const wanted = matcher(o.filters);
  const names = [...walk(path.join(o.suite, 'test'), '')].filter((n) => n.endsWith('.js') && !n.includes('_FIXTURE') && wanted(n)).filter((_, i) => i % o.shard[1] === o.shard[0] - 1);
  if (names.length === 0) throw new Error('no test matches');
  const started = Date.now();
  const results = await runAll(o, names);
  const expectations = v8Expectations();
  const failed = results.filter((t) => t.status !== 'pass' && t.status !== 'skipped');
  for (const t of failed) {
    const e = expectationOf(expectations, t.name);
    if (e) t.v8 = e;
  }
  const { total, top, group } = tally(results);
  const reasons = {};
  for (const t of results) if (t.status === 'skipped') reasons[t.reason] = (reasons[t.reason] ?? 0) + 1;
  for (const t of failed) {
    console.log(`${t.status.padEnd(7)} ${t.name}${t.v8 ? `  (V8: ${t.v8})` : ''}`);
    if (o.verbose) for (const r of t.runs) if (r.status !== 'pass') console.log(`        ${r.mode}: ${r.detail}`);
  }
  console.log(`\n${table({ ...top, total })}\n`);
  for (const [r, n] of Object.entries(reasons)) console.log(`${n} skipped: ${r}`);
  console.log(`${failed.filter((t) => t.v8).length} of the ${failed.length} tests that did not pass are ones that V8's test262.status expects to fail or skips`);
  const commit = (dir) => { try { return execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(); } catch { return null; } };
  fs.mkdirSync(path.dirname(o.out), { recursive: true });
  fs.writeFileSync(o.out, JSON.stringify({
    engine: o.engine, flags: o.flags, filters: o.filters, shard: o.shard.join('/'), timeout: o.timeout, timeZone: process.env.TZ, date: new Date(started).toISOString(), seconds: Math.round((Date.now() - started) / 1000),
    commit: commit(REPO), test262: commit(o.suite), total, directories: top, groups: group, skipped: reasons, results,
  }, null, 1));
  return failed.length > 0 ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().then((code) => { process.exitCode = code; }, (e) => { console.error(`test262.mjs: ${e.message}`); process.exitCode = 2; });
