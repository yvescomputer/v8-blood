// Replaces the matcher behind RegExp.prototype.exec with the Blood port: `RegExpBuiltinExec` is redone here in
// JavaScript, and the match itself is asked from `oracle serve` over two FIFOs. Installed by suite.mjs.
'use strict';
const fs = require('node:fs');
const cp = require('node:child_process');
const path = require('node:path');

exports.install = function (oracle, dir, mode, dollar) {
  const id = path.join(dir, `serve-${process.pid}`);
  cp.execFileSync('mkfifo', [id + '.in', id + '.out']);
  const child = cp.spawn('/bin/sh', ['-c', `exec "${oracle}" serve < "${id}.in" > "${id}.out"`], { stdio: ['ignore', 'ignore', 'inherit'] });
  child.unref();
  const to = fs.openSync(id + '.in', 'w'), from = fs.openSync(id + '.out', 'r');
  fs.unlinkSync(id + '.in'); fs.unlinkSync(id + '.out');

  const chunk = Buffer.alloc(1 << 16);
  const HEX = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, '0'));
  const fromCharCode = String.fromCharCode, cc = String.prototype.charCodeAt, call = Function.prototype.call, apply = Reflect.apply;
  const hex = s => { let o = ''; for (let i = 0; i < s.length; i++) { const c = apply(cc, s, [i]); o += HEX[c >> 8] + HEX[c & 255]; } return o; };
  const count = { n: 0 };
  // Tests replace builtins, so nothing is looked up on a prototype later.
  const cutFn = String.prototype.slice, splitFn = String.prototype.split, mapFn = Array.prototype.map, sortFn = Array.prototype.sort;
  const cut = (s, a, b) => apply(cutFn, s, [a, b]), split = (s, x) => apply(splitFn, s, [x]), map = (l, f) => apply(mapFn, l, [f]);
  const includes = (s, c) => { for (let i = 0; i < s.length; i++) if (s[i] === c) return true; return false; };
  function ask(line) {
    count.n++;
    const b = Buffer.from(line + '\n', 'latin1');
    let at = 0;
    while (at < b.length) at += fs.writeSync(to, b, at);
    let s = '';
    for (;;) {
      const n = fs.readSync(from, chunk);
      if (n === 0) throw new Error('BLOOD ORACLE DIED');
      s += chunk.latin1Slice(0, n);
      if (chunk[n - 1] === 10) return cut(s, 0, -1);
    }
  }
  const P = RegExp.prototype;
  const real = P.exec;
  const get = n => Object.getOwnPropertyDescriptor(P, n).get;
  const source = get('source'), bits = [['d', get('hasIndices')], ['g', get('global')], ['i', get('ignoreCase')], ['m', get('multiline')], ['s', get('dotAll')], ['u', get('unicode')], ['v', get('unicodeSets')], ['y', get('sticky')]];
  if (Object.getOwnPropertyDescriptor(P, 'linear')) bits.push(['l', get('linear')]);
  const known = new Map();
  let before;
  const limits = new WeakMap();
  count.limit = (re, n) => { limits.set(re, n); return re; };
  function names(src, flags, line) {
    const k = flags + '/' + src;
    let v = known.get(k);
    if (v === undefined) {
      const a = ask(`parse\t${line}\t`);
      if (a[0] === 'E') throw new Error('BLOOD REJECTS ' + a);
      v = [];
      const parts = split(a, ' ');
      for (let k = 2; k < parts.length; k++) {
        const x = split(parts[k], '=');
        const units = split(x[0], '.');
        units.length--;
        v[v.length] = [apply(fromCharCode, null, map(units, Number)), +x[1]];
      }
      // The groups object has the names in the order of the capture indices.
      apply(sortFn, v, [(x, y) => x[1] - y[1]]);
      known.set(k, v);
    }
    return v;
  }
  const define = Object.defineProperty, create = Object.create, isRegExp = require('node:util/types').isRegExp;
  const exec = {
    exec(string) {
      if (!isRegExp(this) || this === P) return apply(real, this, [string]);
      const s = `${typeof string === 'symbol' ? apply(real, this, [string]) : string}`;
      let last = +this.lastIndex;
      last = last > 0 ? Math.min(Math.floor(last), Number.MAX_SAFE_INTEGER) : 0;
      let flags = '';
      for (let k = 0; k < bits.length; k++) if (apply(bits[k][1], this, [])) flags += bits[k][0];
      const advance = includes(flags, 'g') || includes(flags, 'y');
      if (!advance) last = 0;
      const src = apply(source, this, []);
      const pattern = src === '(?:)' ? '' : src;
      let a = 'null';
      if (last <= s.length) {
        const limit = limits.get(this) ?? 0;
        a = ask(`${mode}\t${flags || '-'}\t${last}\t${hex(pattern)}\t${s === before ? '=' : hex(s)}\t${limit}`);
        before = s;
      }
      if (a === 'E stack') throw new RangeError('Maximum call stack size exceeded');
      if (a[0] === 'E') throw new SyntaxError(`Invalid regular expression: /${src}/${flags}: ${cut(a, 2)}`);
      if (a === 'null') { if (advance) this.lastIndex = 0; return null; }
      const o = map(split(a, ' '), Number);
      // The original engine still runs for RegExp.$1 and its relatives in files that read them.
      if (dollar) { if (advance) this.lastIndex = last; apply(real, this, [s]); }
      if (advance) this.lastIndex = o[1];
      const result = [];
      const n = o.length / 2;
      for (let i = 0; i < n; i++) define(result, i, { value: o[2 * i] < 0 ? undefined : cut(s, o[2 * i], o[2 * i + 1]), writable: true, enumerable: true, configurable: true });
      const groupsOf = f => {
        const list = names(src, flags, `${flags || '-'}\t0\t${hex(pattern)}`);
        if (!list.length) return undefined;
        const g = create(null);
        for (let k = 0; k < list.length; k++) { const name = list[k][0], i = list[k][1]; if (!(name in g) || o[2 * i] >= 0) g[name] = f(i); }
        return g;
      };
      const put = (t, k, value) => define(t, k, { value, writable: true, enumerable: true, configurable: true });
      put(result, 'index', o[0]);
      put(result, 'input', s);
      put(result, 'groups', groupsOf(i => result[i]));
      if (includes(flags, 'd')) {
        const pair = i => o[2 * i] < 0 ? undefined : [o[2 * i], o[2 * i + 1]];
        const ix = [];
        for (let i = 0; i < n; i++) define(ix, i, { value: pair(i), writable: true, enumerable: true, configurable: true });
        put(ix, 'groups', groupsOf(i => ix[i]));
        put(result, 'indices', ix);
      }
      return result;
    }
  }.exec;
  define(P, 'exec', { value: exec, writable: true, enumerable: false, configurable: true });
  return count;
};
