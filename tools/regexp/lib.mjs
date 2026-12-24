// Shared helpers of the differential tests: case files, the Blood oracle binary, and Node's answers.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const hex = s => { let o = ''; for (let i = 0; i < s.length; i++) o += s.charCodeAt(i).toString(16).padStart(4, '0'); return o; };
export const caseLine = c => `${c.flags || '-'}\t${c.lastIndex ?? 0}\t${hex(c.pattern)}\t${hex(c.subject ?? '')}`;

export function runBlood(bin, mode, cases, tmp, extra = []) {
  writeFileSync(tmp, cases.map(caseLine).join('\n') + '\n');
  const out = execFileSync(bin, [mode, tmp, ...extra], { maxBuffer: 1 << 30, encoding: 'latin1' });
  return out.split('\n').slice(0, -1);
}

// Like runBlood, but survives crashes and hangs of the binary: the case that caused it gets the answer CRASH.
export function runBloodSafe(bin, mode, cases, tmp, timeout = 60000, crashes = { left: 40 }) {
  if (!cases.length) return [];
  writeFileSync(tmp, cases.map(caseLine).join('\n') + '\n');
  try {
    const out = execFileSync(bin, [mode, tmp], { maxBuffer: 1 << 30, encoding: 'latin1', timeout, stdio: ['ignore', 'pipe', 'pipe'] });
    return out.split('\n').slice(0, -1);
  } catch (e) {
    if (cases.length === 1) {
      crashes.left--;
      return ['CRASH ' + (e.signal === 'SIGTERM' ? 'timeout' : String(e.stderr).split('\n').slice(0, 2).join(' | '))];
    }
    if (crashes.left <= 0) return cases.map(() => 'CRASH (not run)');
    const h = cases.length >> 1;
    const t = Math.max(2000, timeout >> 1);
    return [...runBloodSafe(bin, mode, cases.slice(0, h), tmp, t, crashes), ...runBloodSafe(bin, mode, cases.slice(h), tmp, t, crashes)];
  }
}

export function errorText(e, c) {
  const p = `Invalid regular expression: /${c.pattern}/${[...c.flags].sort().join("")}: `;
  return e.message.startsWith(p) ? e.message.slice(p.length) : e.message;
}

export function walk(dir, filter, out = []) {
  for (const n of readdirSync(dir).sort()) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, filter, out); else if (filter(p)) out.push(p);
  }
  return out;
}

// Regexp literals and RegExp("..") strings of a JS source, found with a rough scan. A wrong candidate is still a valid
// input, because every candidate is judged by Node.
export function extractPatterns(source) {
  const found = [];
  const re = /\/((?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^\/\\\n*\[])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^\/\\\n\[])*)\/([a-z]*)/g;
  for (const m of source.matchAll(re)) found.push({ pattern: m[1], flags: m[2] });
  const str = /RegExp\s*\(\s*("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\$])*`)\s*(?:,\s*["'`]([a-z]*)["'`])?/g;
  for (const m of source.matchAll(str)) {
    try { found.push({ pattern: (0, eval)(m[1]), flags: m[2] ?? '' }); } catch {}
  }
  return found;
}

export function extractStrings(source) {
  const out = new Set();
  for (const m of source.matchAll(/"(?:\\.|[^"\\\n]){0,200}"|'(?:\\.|[^'\\\n]){0,200}'/g)) {
    try { out.add((0, eval)(m[0])); } catch {}
  }
  return [...out];
}

export const validFlags = f => /^(?!.*(.).*\1)[dgimsuvy]*$/.test(f) && !(f.includes('u') && f.includes('v'));

export const REFS = process.env.V8_REFS ?? join(process.env.HOME, 'Projects/v8-blood-refs');
export const corpusFiles = () => [
  ...walk(join(REFS, 'v8/test/mjsunit'), p => /regexp/.test(p.slice(REFS.length)) && /\.m?js$/.test(p)),
  ...walk(join(REFS, 'test262/test/built-ins/RegExp'), p => p.endsWith('.js')),
  ...walk(join(REFS, 'test262/test/language/literals/regexp'), p => p.endsWith('.js')),
];

export function corpusPatterns() {
  const seen = new Map();
  for (const f of corpusFiles()) {
    const src = readFileSync(f, 'utf8');
    const strings = extractStrings(src);
    for (const { pattern, flags } of extractPatterns(src)) {
      if (!validFlags(flags) || pattern.includes('\n')) continue;
      const k = flags + '/' + pattern;
      const e = seen.get(k);
      if (e) { e.files.push(f); for (const s of strings) if (e.strings.length < 60) e.strings.push(s); }
      else seen.set(k, { pattern, flags, files: [f], strings: strings.slice(0, 60) });
    }
  }
  return [...seen.values()];
}

export function rng(seed) {
  let s = seed >>> 0;
  return n => { s = (Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 12), 0x297a2d39); t = (t ^ (t >>> 15)) >>> 0; return t % n; };
}
