// JS_BUNDLE_MODULE:first.mjs
import { b, bump } from './second.mjs';
import * as second from './second.mjs';
log('first', b, second.default.name);
export let a = 1;
export { a as 'a string name', b as rebound };
export function early() { return 'early ' + typeof b }
export default class {}
export const steps = () => { bump(); a++; return [a, b, second.b] };
// JS_BUNDLE_MODULE:second.mjs
import { early } from './first.mjs';
import * as first from './first.mjs';
export let b = 10;
export const bump = () => { b += 5 };
export default function () {}
log('second', early());
try { first.a } catch (e) { log(e.name, e.message) }
try { Object.keys(first) } catch (e) { log(e.name, e.message) }
log('a' in first, 'zz' in first, Reflect.ownKeys(first).map(String).join());
// JS_BUNDLE_MODULE:stars.mjs
export * from './star_a.mjs';
export * from './star_b.mjs';
export * as nested from './star_a.mjs';
export let own = 'own';
// JS_BUNDLE_MODULE:star_a.mjs
export let one = 'a1', both = 'a', own = 'hidden';
export { shared } from './star_shared.mjs';
export default 1;
// JS_BUNDLE_MODULE:star_b.mjs
export let two = 'b2', both = 'b';
export { shared } from './star_shared.mjs';
// JS_BUNDLE_MODULE:star_shared.mjs
export let shared = 'shared';
// JS_BUNDLE_MODULE:ambiguous.mjs
import { both } from './stars.mjs';
// JS_BUNDLE_MODULE:missing.mjs
import { nothing } from './star_a.mjs';
// JS_BUNDLE_MODULE:indirect_missing.mjs
export { nothing as something } from './star_a.mjs';
// JS_BUNDLE_MODULE:circular_a.mjs
export { x } from './circular_b.mjs';
// JS_BUNDLE_MODULE:circular_b.mjs
export { x } from './circular_a.mjs';
// JS_BUNDLE_MODULE:syntax.mjs
let let = 1;
// JS_BUNDLE_MODULE:throws.mjs
log('throws runs');
throw new RangeError('from the module');
// JS_BUNDLE_MODULE:uses_throws.mjs
import './throws.mjs';
log('never');
// JS_BUNDLE_MODULE:tla_a.mjs
log('tla_a start');
await null;
await new Promise(r => setTimeout(r, 1));
log('tla_a end');
export let v = await Promise.resolve(42);
// JS_BUNDLE_MODULE:tla_b.mjs
log('tla_b start');
await 0;
log('tla_b end');
// JS_BUNDLE_MODULE:tla_sync.mjs
log('tla_sync');
// JS_BUNDLE_MODULE:tla_parent.mjs
import { v } from './tla_a.mjs';
import './tla_b.mjs';
import './tla_sync.mjs';
log('tla_parent', v);
// JS_BUNDLE_MODULE:tla_cycle.mjs
import { late } from './tla_cycle2.mjs';
export let mine = 1;
await 0;
log('tla_cycle', late);
// JS_BUNDLE_MODULE:tla_cycle2.mjs
import { mine } from './tla_cycle.mjs';
export let late = 'late';
await 0;
try { mine } catch (e) { log(e.message) }
// JS_BUNDLE_MODULE:tla_rejects.mjs
await Promise.reject(new TypeError('no'));
// JS_BUNDLE_MODULE:data.json
{ "x": [1, 2, { "y": null }] }
// JS_BUNDLE_MODULE:meta.mjs
export const meta = import.meta, again = import.meta, f = () => import.meta;
// JS_BUNDLE_MODULE_ENTRYPOINT:entry.mjs
import * as first from './first.mjs';
import * as stars from './stars.mjs';
import data, { default as same } from './data.json' with { type: 'json' };
import { meta, again, f } from './meta.mjs';
const show = async (what) => {
  try { const n = await what(); log(typeof n, Object.keys(n).join()) } catch (e) { log(e.constructor.name, e.message) }
};
log(first.a, first.steps().join(), first['a string name'], first.rebound, first.default.name, first.early());
log(JSON.stringify(Object.getOwnPropertyDescriptor(first, 'a')), Object.prototype.toString.call(first), Object.isExtensible(first), Object.isFrozen(first), Object.isSealed(first));
for (const f of [() => { first.a = 1 }, () => { delete first.a }, () => { delete first.zz }, () => { first.zz = 1 }, () => Object.defineProperty(first, 'a', { value: 7 }), () => Object.defineProperty(first, 'a', { value: first.a }), () => Object.setPrototypeOf(first, {}), () => Object.setPrototypeOf(first, null), () => Object.freeze(first), () => { with_a = 1 }]) {
  try { log('ok', typeof f()) } catch (e) { log(e.name, e.message) }
}
log(Reflect.set(first, 'a', 1), Reflect.deleteProperty(first, 'a'), Reflect.deleteProperty(first, 'q'), Reflect.has(first, 'steps'), Reflect.getPrototypeOf(first));
log(Object.keys(stars).join(), stars.own, stars.shared, stars.both, stars.nested.both, 'default' in stars);
log(JSON.stringify(data), data === same, data === (await import('./data.json', { with: { type: 'json' } })).default);
log(meta === again, meta === f(), Object.getPrototypeOf(meta), typeof this);
await show(() => import('./ambiguous.mjs'));
await show(() => import('./missing.mjs'));
await show(() => import('./indirect_missing.mjs'));
await show(() => import('./circular_a.mjs'));
await show(() => import('./syntax.mjs'));
await show(() => import('./uses_throws.mjs'));
await show(() => import('./throws.mjs'));
log((await import('./uses_throws.mjs').catch(e => e)) === (await import('./throws.mjs').catch(e => e)));
await show(() => import('./tla_parent.mjs'));
await show(() => import('./tla_cycle.mjs'));
await show(() => import('./tla_rejects.mjs'));
await show(() => import({ toString() { throw new EvalError('specifier') } }));
await show(() => import('./first.mjs', 1));
await show(() => import('./first.mjs', { with: 1 }));
await show(() => import('./first.mjs', { with: { type: 1 } }));
await show(() => import('./first.mjs', { get with() { throw new URIError('with') } }));
log((await import('./first.mjs')) === first);
{
  const order = [];
  const p = import('./tla_sync.mjs').then(() => order.push('import'));
  Promise.resolve().then(() => order.push(1));
  await p;
  log(order.join());
}
