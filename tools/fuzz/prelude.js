var __seen;
function show(v, d) {
  d = d || 0;
  if (typeof v === 'string') return d ? JSON.stringify(v) : v;
  if (typeof v === 'bigint') return v + 'n';
  if (typeof v === 'symbol') return v.toString();
  if (typeof v === 'number') return Object.is(v, -0) ? '-0' : String(v);
  if (v === null || typeof v !== 'object' && typeof v !== 'function') return String(v);
  if (typeof v === 'function') return '[fn ' + v.name + '/' + v.length + ']';
  if (d > 6) return '...';
  if (v instanceof Error) return v.name + ': ' + v.message;
  if (v instanceof RegExp) return String(v);
  if (v instanceof Date) return isNaN(v) ? 'Invalid Date' : v.toISOString();
  if (v instanceof Map) return 'Map{' + [...v].map(e => show(e[0], d + 1) + '=>' + show(e[1], d + 1)).join(',') + '}';
  if (v instanceof Set) return 'Set{' + [...v].map(e => show(e, d + 1)).join(',') + '}';
  if (Array.isArray(v)) {
    let r = [];
    for (let i = 0; i < v.length && i < 200; i++) r.push(i in v ? show(v[i], d + 1) : '<hole>');
    for (const k of Object.keys(v)) if (!/^\d+$/.test(k)) r.push(k + ':' + show(v[k], d + 1));
    return '[' + r.join(',') + ']';
  }
  if (ArrayBuffer.isView(v) && !(v instanceof DataView)) return v.constructor.name + '(' + Array.prototype.map.call(v, x => show(x, d + 1)).toString() + ')';
  let n = '';
  try { n = v.constructor && v.constructor !== Object ? v.constructor.name + ' ' : ''; } catch { n = '? '; }
  return n + '{' + Reflect.ownKeys(v).map(k => String(k) + ':' + show(v[k], d + 1)).join(',') + '}';
}
function P(...a) { print(a.map(x => show(x)).join(' ')); }
function T(f, label) { try { P((label || '') + 'ok', f()); } catch (e) { P((label || '') + 'throws', e instanceof Error ? e.name + ': ' + e.message : show(e)); } }
