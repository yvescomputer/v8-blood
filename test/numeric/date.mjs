// Dates against Node, in every time zone that both the system and ICU know.
//
// The time zone data must be of ICU's version, process.versions.tz: ZONEINFO names another directory to read it from.
import { readFileSync } from 'node:fs';
import { check, N, rand, int, pick, units, hex, show, fromBits, bits } from './lib.mjs';

// Names are in UTF-8, which the runner reads as Latin-1.
const utf8 = (s) => Buffer.from(s).toString('latin1');
// ICU ignores the host's zone "Eire": its ID is short, and C's `timezone` isn't its standard offset.
const DIFFERENT = ['Eire'];
const zones = [...readFileSync(new URL('../../src/date/time_zone_names.blood', import.meta.url), 'latin1').matchAll(/^    \("(.*?)", \d+, \d+\),$/gm)].map((m) => m[1])
  .filter((z) => (process.env.ZONES ? process.env.ZONES.split(',').includes(z) : !DIFFERENT.includes(z)));
const only = process.argv.slice(2);
const DAY = 86400000, MAX = 8.64e15;

// Changes the zone of this process and gives the line that changes the driver's.
const useZone = (z) => { process.env.TZ = z; return [`zone\t${z}\t${process.env.ZONEINFO ?? ''}`, 'ok']; };
const BLOCK = 500;
// Blocks of cases that all begin with a time zone, so that the runner's batches do too.
function perZone(name, n, make) {
  if (only.length && !only.includes(name)) return;
  const cases = [];
  for (let k = 0; cases.length < n || k < zones.length; k++) {
    cases.push(useZone(zones[k % zones.length]));
    while (cases.length % BLOCK) cases.push(make());
  }
  process.env.TZ = 'UTC';
  check(name, cases);
}


const time = () => {
  switch (int(8)) {
    case 0: return Math.floor(rand() * 2 * MAX - MAX);
    case 1: return Math.floor((rand() * 400 - 200) * 365 * DAY);
    case 2: return Math.floor(rand() * 200 * 365 * DAY) - 100 * 365 * DAY;
    // Whole hours, where the offsets change.
    case 3: return int(70 * 366 * 24) * 3600000 + pick([-1, 0, 1, 1000 * int(3600)]);
    case 4: return -int(100 * 366 * 24) * 3600000 + pick([-1, 0, 1, 1000 * int(3600)]);
    case 5: return int(200 * 366 * 24) * 3600000 + pick([-1, 0, 1]);
    case 6: return pick([0, -1, MAX, -MAX, 2 ** 31 * 1000, 2 ** 31 * 1000 - 1, -(2 ** 31) * 1000, Date.UTC(2000, 1, 29), Date.UTC(1900, 1, 28), -62198755200000, 253402300800000]);
    default: return Date.UTC(1900 + int(200), int(12), 1 + int(31), int(24));
  }
};
const show1 = (t) => {
  const d = new Date(t);
  const parts = [d.getTimezoneOffset(), d.getFullYear(), d.getMonth(), d.getDate(), d.getDay(), d.getHours(), d.getMinutes(), d.getSeconds(), d.getMilliseconds()];
  return `${d.toDateString()}|${utf8(d.toTimeString())}|${utf8(d.toString())}|${d.toUTCString()}|${d.toISOString()}|${parts.map((x) => x + 0).join(' ')} `;
};
perZone('date', N, () => { const t = time(); return [`date\t${hex(t)}`, show1(t)]; });

const local = () => {
  const d = [1900 + int(200), int(12), 1 + int(31), int(24), int(60), pick([0, int(60)]), 0];
  if (int(3) === 0) d[3] = int(5), d[4] = pick([0, 30, 59, int(60)]);
  if (int(5) === 0) { const k = int(7); d[k] = pick([int(1e6) - 5e5, rand() * 100 - 50, -int(100), 1e20, NaN, Infinity, -0.5, 275760, -271821]); }
  if (d[0] > -1 && d[0] < 100) d[0] += 1900; // The constructor would add this.
  return d;
};
const seven = (d) => d.map(hex).join('');
perZone('datelocal', N, () => { const d = local(); return [`datelocal\t${seven(d)}`, show(new Date(...d).valueOf())]; });
if (!only.length || only.includes('dateutc')) check('dateutc', N, () => { const d = local(); return [`dateutc\t${seven(d)}`, show(Date.UTC(...d))]; });

const two = (n) => String(n).padStart(2, '0');
const iso = () => {
  const y = pick([String(1000 + int(9000)), String(int(10000)).padStart(4, '0'), `${pick('+-')}${String(int(280000)).padStart(6, '0')}`, `${int(99999)}`, '-000000']);
  let s = y;
  if (int(8)) s += `-${two(int(14))}`;
  if (int(8)) s += `-${two(int(33))}`;
  if (int(3)) {
    s += `${pick(['T', 'T', 'T', 't', ' '])}${two(int(26))}:${two(int(62))}`;
    if (int(3)) s += `:${two(int(62))}`;
    if (int(2)) s += `.${String(int(10 ** (1 + int(12))))}`;
    s += pick(['', 'Z', 'z', '+01:00', '-0330', '+5', '-24:00', '+00:60', ' GMT', 'Z ', '+0100x', '+123:45']);
  }
  return s;
};
const words = ['Jan', 'february', 'Mar', 'APRIL', 'may', 'Jun', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec', 'Mon', 'Tue,', 'GMT', 'UTC', 'UT', 'Z', 'EST', 'PDT', 'CDT', 'MST', 'am', 'PM', 'T', 'AM.', 'foo', 'jax',
  '(comment)', '(a (b) c)', '(open', ')', '+', '-', '/', '.', ':', '::', ',', ' ', '\u00a0', '\u2028', '\n', '\0', '\u0661', '+0100', '-8', '-0800', '+01:30', 'GMT+2', 'GMT-0230', '12:34', '1:2:3', '01:02:03.4', '23:59:59.9999999999', '24:00', '24:00:01', '10::',
  '10:20.5', '0', '1', '12', '13', '31', '32', '49', '50', '99', '100', '1999', '2024', '0005', '00001', '275760', '1234567890123', '4294967296'];
const legacy = () => {
  if (int(3) === 0) return `${pick(['Mon ', '', 'Tue, '])}${pick([`${pick(words.slice(0, 12))} ${int(33)}`, `${int(33)} ${pick(words.slice(0, 12))}`, `${int(14)}/${int(33)}`])}${pick([' ', '/', '-', ', '])}${pick([int(100), 1900 + int(200), int(300000)])}` +
    `${pick(['', ` ${int(25)}:${two(int(61))}`, ` ${int(14)}:${two(int(60))}:${two(int(60))} ${pick(['AM', 'pm'])}`])}${pick(['', ' GMT', ' UTC+0100', ' EST', ' (x)', ' +0200', 'Z'])}`;
  let s = '';
  for (let k = 1 + int(6); k > 0; k--) s += pick(words) + pick(['', ' ', ' ', '-']);
  return s;
};
const mutate = (s) => {
  if (int(3) || !s) return s;
  const k = int(s.length);
  return s.slice(0, k) + pick(['', pick(words), String.fromCharCode(32 + int(95))]) + s.slice(k + int(2));
};
perZone('dateparse', N, () => {
  const s = pick([() => mutate(iso()), () => mutate(legacy()), () => mutate(new Date(time())[pick(['toString', 'toISOString', 'toUTCString', 'toDateString'])]())])();
  return [`dateparse\t${units(s)}`, show(Date.parse(s))];
});
