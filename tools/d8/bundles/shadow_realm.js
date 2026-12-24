// Flags: --harmony-shadow-realm
// JS_BUNDLE_MODULE:inner.mjs
export const value = 5;
export const add = (a, b) => a + b;
export const object = {};
export default 'the default';
globalThis.seen = (globalThis.seen ?? 0) + 1;
// JS_BUNDLE_MODULE:bad.mjs
throw new Error('inside');
// JS_BUNDLE_MODULE_ENTRYPOINT:entry.mjs
const r = new ShadowRealm();
// V8 16.2 shows objects of all realms with their constructor, the V8 of Node 26 only those of its own.
const message = (e) => e.message.replace('[object Object]', '#<Object>');
const run = (f) => {
  try { const v = f(); log(typeof v, typeof v === 'function' ? v.name + v.length : String(v)) } catch (e) { log(e.constructor === TypeError || e.constructor === SyntaxError, e.name, message(e)) }
};
log(ShadowRealm.length, ShadowRealm.name, String(r), Object.getOwnPropertyNames(ShadowRealm.prototype).join());
run(() => ShadowRealm());
for (const s of ['1 + 1', '"a"', 'Symbol.iterator', 'undefined', '10n', '({})', '[]', 'new Error("x")', 'throw 1', 'throw new RangeError("inner")', 'let let', '(function named(a, b) {})', '(() => {})', 'Object.defineProperty(() => {}, "name", { value: 3 })', 'Object.defineProperty(() => {}, "length", { value: -5.5 })', 'Object.defineProperty(function () {}, "length", { get() { throw 1 } })', 'new Proxy(function () {}, {})', 'globalThis.keep = 7; var v = 8; let l = 9; l', 'keep + v', 'typeof l', 'typeof log', '"use strict"; var s = 1; typeof s', 'typeof s'])
  run(() => r.evaluate(s));
run(() => r.evaluate(1));
run(() => r.evaluate({ toString: () => '1' }));
// The V8 of Node 26 loses the arguments of this message.
try { ShadowRealm.prototype.evaluate.call({}, '1') } catch (e) { log(e.name) }
run(() => ShadowRealm.prototype.importValue.call({}, 'a', 'b'));
const f = r.evaluate('(...a) => a.map(x => typeof x).join() + typeof globalThis.log');
run(() => f(1, 'b', () => 1, undefined, null));
run(() => f({}));
run(() => f());
run(() => new f());
run(() => Object.getPrototypeOf(f) === Function.prototype);
run(() => Object.getOwnPropertyNames(f).join());
run(() => r.evaluate('() => ({})')());
run(() => r.evaluate('() => { throw new Error("deep") }')());
run(() => r.evaluate('() => () => 3')()());
run(() => r.evaluate('(cb) => cb(4)')((x) => x * 2));
run(() => r.evaluate('(cb) => { try { cb() } catch (e) { return (e instanceof TypeError) + e.message } }')(() => { throw new RangeError('outer') }));
run(() => r.evaluate('(cb) => { try { cb() } catch (e) { return (e instanceof TypeError) + e.message.replace("[object Object]", "#<Object>") } }')(() => ({})));
run(() => r.evaluate('(cb) => cb')(f) === f);
run(() => r.evaluate('new ShadowRealm().evaluate("() => 12")')());
const show = async (what) => {
  try { const v = await what(); log(typeof v, typeof v === 'function' ? v(2, 3) : String(v)) } catch (e) { log(e.constructor === TypeError, e.name, message(e)) }
};
await show(() => r.importValue('./inner.mjs', 'value'));
await show(() => r.importValue('./inner.mjs', 'add'));
await show(() => r.importValue('./inner.mjs', 'default'));
await show(() => r.importValue('./inner.mjs', 'object'));
await show(() => r.importValue('./inner.mjs', 'nothing'));
await show(() => r.importValue({ toString: () => './inner.mjs' }, 'value'));
await show(() => r.importValue({ toString() { throw new RangeError('spec') } }, 'value'));
log(r.evaluate('seen'), typeof seen);
